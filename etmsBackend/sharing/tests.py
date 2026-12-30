import io
import re
from datetime import timedelta
from smtplib import SMTPException
from unittest import mock

from django.contrib.auth import get_user_model
from django.core import mail
from django.core.cache import cache
from django.core.management import CommandError, call_command
from django.test import override_settings
from django.utils import timezone
from rest_framework.test import APITestCase

from expenses.models import Category, Expense

from .models import Connection


class SharingTestCase(APITestCase):
    def setUp(self):
        cache.clear() # Forget the emails counted by other tests
        self.parent = self.create_user("parent@example.com", role="premium")
        self.child = self.create_user("child@example.com")
        self.stranger = self.create_user("stranger@example.com", role="premium")
        self.food, _ = Category.objects.get_or_create(name="Food")
        self.expense = Expense.objects.create(user=self.child, title="Snack", category=self.food, amount=40, date="2026-03-05")

    def create_user(self, email, **fields):
        return get_user_model().objects.create_user(username=email, email=email, **fields)

    def invite(self, user, direction, email, access):
        self.client.force_authenticate(user)
        return self.client.post("/api/connections/", {"direction": direction, "email": email, "access": access})

    def token(self):
        return re.search(r"/invitation/([\w-]+)", mail.outbox[-1].body)[1]

    def accept(self, user, token=None):
        self.client.force_authenticate(user)
        return self.client.post(f"/api/invitations/{token or self.token()}/")

    def connect(self, access):
        """The parent asks for access, and the child accepts."""
        self.assertEqual(self.invite(self.parent, "request", "child@example.com", access).status_code, 201)
        self.assertEqual(self.accept(self.child).status_code, 200)

    def list_expenses(self, user, account):
        self.client.force_authenticate(user)
        return self.client.get("/api/expenses/", {"account": account.id})


class ConnectionTests(SharingTestCase):
    def test_nothing_is_shared_before_accepting(self):
        self.invite(self.parent, "request", "child@example.com", "manage")
        self.assertEqual(mail.outbox[0].to, ["child@example.com"])
        self.assertEqual(self.list_expenses(self.parent, self.child).status_code, 404)

    def test_only_the_invited_person_can_accept(self):
        self.invite(self.parent, "request", "child@example.com", "manage")
        self.assertEqual(self.accept(self.parent).status_code, 403)
        self.assertEqual(self.accept(self.stranger).status_code, 403)
        self.assertEqual(self.accept(None).status_code, 401)
        self.assertEqual(self.accept(self.child, token="guess").status_code, 404)
        self.assertEqual(self.list_expenses(self.parent, self.child).status_code, 404)

    def test_the_token_is_not_given_to_the_sender(self):
        response = self.invite(self.parent, "request", "child@example.com", "manage")
        self.assertNotIn(self.token(), str(response.data))
        self.assertNotIn(self.token(), str(self.client.get("/api/connections/").data))

    def test_managing_an_account(self):
        self.connect("manage")
        self.assertEqual(self.list_expenses(self.parent, self.child).data["count"], 1)
        account = f"?account={self.child.id}"
        data = {"title": "Book", "category": self.food.id, "amount": "90", "date": "2026-03-06"}
        created = self.client.post(f"/api/expenses/{account}", data)
        self.assertEqual(created.status_code, 201)
        updated = self.client.put(f"/api/expenses/{self.expense.id}/{account}", {**data, "title": "Fruit"})
        self.assertEqual(updated.status_code, 200)
        # Both still belong to the child
        self.assertEqual(set(self.child.expense_set.values_list("title", flat=True)), {"Book", "Fruit"})
        self.assertFalse(self.parent.expense_set.exists())
        summary = self.client.get("/api/expenses/summary/", {"account": self.child.id, "month": "2026-03"})
        self.assertEqual(summary.data["count"], 2)
        self.assertEqual(self.client.delete(f"/api/expenses/delete/{self.expense.id}/{account}").status_code, 204)

        # It works in one direction only, and for nobody else
        self.assertEqual(self.list_expenses(self.child, self.parent).status_code, 404)
        self.assertEqual(self.list_expenses(self.stranger, self.child).status_code, 404)

    def test_viewing_does_not_allow_changes(self):
        self.connect("view")
        self.assertEqual(self.list_expenses(self.parent, self.child).data["count"], 1)
        account = f"?account={self.child.id}"
        data = {"title": "x", "category": self.food.id, "amount": "1"}
        self.assertEqual(self.client.post(f"/api/expenses/{account}", data).status_code, 403)
        self.assertEqual(self.client.put(f"/api/expenses/{self.expense.id}/{account}", data).status_code, 403)
        self.assertEqual(self.client.delete(f"/api/expenses/delete/{self.expense.id}/{account}").status_code, 403)
        self.expense.refresh_from_db()
        self.assertEqual(self.expense.title, "Snack")

    def test_report_access_does_not_open_the_account(self):
        self.connect("report")
        for path in ["/api/expenses/", "/api/expenses/summary/", "/api/expenses/export/"]:
            with self.subTest(path=path):
                self.client.force_authenticate(self.parent)
                self.assertEqual(self.client.get(path, {"account": self.child.id}).status_code, 404)

    def test_owner_can_share_and_both_can_stop(self):
        for stopper in [self.stranger, self.child]:
            with self.subTest(stopper=stopper.email):
                self.invite(self.stranger, "share", "Child@example.com", "view")
                self.accept(self.child)
                self.assertEqual(self.list_expenses(self.child, self.stranger).status_code, 200)
                listed = self.client.get("/api/connections/").data[0]
                self.assertEqual((listed["my_role"], listed["person"], listed["account"]), ("viewer", "stranger@example.com", self.stranger.id))

                url = f"/api/connections/{listed['id']}/"
                self.client.force_authenticate(self.parent)
                self.assertEqual(self.client.delete(url).status_code, 404)
                self.client.force_authenticate(stopper)
                self.assertEqual(self.client.delete(url).status_code, 204)
                self.assertEqual(self.list_expenses(self.child, self.stranger).status_code, 404)

    def test_access_pauses_without_premium(self):
        self.connect("manage")
        self.client.force_authenticate(self.parent)
        self.client.delete("/users/premium/")
        self.parent.refresh_from_db()
        self.assertEqual(self.list_expenses(self.parent, self.child).status_code, 404)
        listed = self.client.get("/api/connections/").data[0]
        self.assertEqual((listed["is_paused"], listed["account"]), (True, None))

    def test_invalid_invitations_are_explained(self):
        self.assertEqual(self.invite(self.child, "share", "a@example.com", "view").status_code, 403)
        self.assertIn("email", self.invite(self.parent, "share", "Parent@example.com", "view").data)
        for number in range(5):
            self.assertEqual(self.invite(self.parent, "share", f"p{number}@example.com", "view").status_code, 201)
        self.assertIn("already", str(self.invite(self.parent, "share", "P1@example.com", "view").data))
        self.assertIn("up to 5", str(self.invite(self.parent, "share", "p9@example.com", "view").data))

    def test_old_invitations_run_out_and_can_be_sent_again(self):
        self.invite(self.parent, "request", "child@example.com", "view")
        Connection.objects.update(created_at=timezone.now() - timedelta(days=15))
        self.assertEqual(self.accept(self.child).status_code, 404)
        self.assertEqual(self.invite(self.parent, "request", "child@example.com", "view").status_code, 201)

    def test_unsent_invitations_are_not_kept(self):
        with mock.patch("django.core.mail.EmailMultiAlternatives.send", side_effect=SMTPException), self.assertLogs("sharing.emails"):
            self.assertEqual(self.invite(self.parent, "share", "a@example.com", "view").status_code, 503)
        self.assertFalse(Connection.objects.exists())

    def test_invitations_are_limited(self):
        with mock.patch("sharing.views.EmailThrottle.get_rate", return_value="1/hour"):
            self.assertEqual(self.invite(self.parent, "share", "a@example.com", "view").status_code, 201)
            self.assertEqual(self.invite(self.parent, "share", "b@example.com", "view").status_code, 429)


class ReportTests(SharingTestCase):
    def send_reports(self, month="2026-03"):
        mail.outbox.clear()
        call_command("send_monthly_reports", month=month, stdout=io.StringIO())
        return sorted(message.to[0] for message in mail.outbox)

    def test_people_without_an_account_can_accept_and_stop(self):
        Expense.objects.create(user=self.parent, title="Secret gift", category=self.food, amount=1250, date="2026-03-02")
        Expense.objects.create(user=self.parent, title="Old", amount=1000, date="2026-02-02")
        self.invite(self.parent, "share", "gran@example.com", "report")
        token = self.token()
        self.assertEqual(self.send_reports(), [])
        self.assertEqual(self.accept(None, token).status_code, 200)

        self.assertEqual(self.send_reports(), ["gran@example.com"])
        message = mail.outbox[0]
        for body in [message.body, message.alternatives[0].content]:
            self.assertIn("1,250.00", body)
            self.assertIn("250.00 more than in February", body)
            self.assertIn(token, body)
            self.assertNotIn("Secret gift", body) # Totals only
        self.assertEqual(self.send_reports(), []) # Only once a month

        self.client.force_authenticate(None)
        self.assertEqual(self.client.delete(f"/api/invitations/{token}/").status_code, 204)
        Expense.objects.create(user=self.parent, amount=5, date="2026-04-02")
        self.assertEqual(self.send_reports("2026-04"), [])

    def test_reports_reach_the_owner_and_viewers(self):
        self.connect("manage")
        self.assertEqual(self.send_reports(), ["parent@example.com"])
        self.client.force_authenticate(self.child)
        self.assertEqual(self.client.patch("/users/profile/", {"monthly_report": True}).status_code, 400)
        self.client.post("/users/premium/")
        with override_settings(DEMO_PREMIUM=True):
            self.assertEqual(self.client.post("/users/premium/").data["role"], "premium")
        self.child.refresh_from_db()
        self.assertEqual(self.client.patch("/users/profile/", {"monthly_report": True}).status_code, 200)
        self.assertEqual(self.send_reports(), ["child@example.com"])
        self.assertEqual(self.send_reports("2025-01"), []) # Nothing spent

    def test_failed_reports_are_sent_by_the_next_run(self):
        self.connect("report")
        with mock.patch("django.core.mail.EmailMultiAlternatives.send", side_effect=SMTPException), self.assertLogs("sharing.emails"):
            with self.assertRaises(CommandError):
                self.send_reports()
        self.assertEqual(self.send_reports(), ["parent@example.com"])

    def test_sending_one_now(self):
        self.client.force_authenticate(self.parent)
        self.assertEqual(self.client.post("/api/reports/send/", {"month": "2026-03"}).status_code, 204)
        self.assertEqual(mail.outbox[0].to, ["parent@example.com"])
        self.assertEqual(self.client.post("/api/reports/send/", {"month": "2026-13"}).status_code, 400)
        self.client.force_authenticate(self.child)
        self.assertEqual(self.client.post("/api/reports/send/", {"month": "2026-03"}).status_code, 403)


class PremiumTests(SharingTestCase):
    def test_upgrading_is_only_possible_in_the_demo(self):
        self.client.force_authenticate(self.child)
        with override_settings(DEMO_PREMIUM=False):
            self.assertEqual(self.client.post("/users/premium/").status_code, 403)
            self.assertFalse(self.client.get("/users/profile/").data["can_upgrade"])
        with override_settings(DEMO_PREMIUM=True):
            self.assertTrue(self.client.get("/users/profile/").data["can_upgrade"])
            self.assertEqual(self.client.post("/users/premium/").data["role"], "premium")
        self.assertEqual(self.client.delete("/users/premium/").data["role"], "normal")

    def test_admins_stay_admins(self):
        admin = self.create_user("admin@example.com", role="admin")
        self.client.force_authenticate(admin)
        self.assertEqual(self.client.delete("/users/premium/").data["role"], "admin")

    def test_export(self):
        self.client.force_authenticate(self.child)
        self.assertEqual(self.client.get("/api/expenses/export/").status_code, 403)
        Expense.objects.create(user=self.parent, title="=1+1", amount=5, date="2026-01-02")
        Expense.objects.create(user=self.parent, title="Café", category=self.food, amount=7, date="2026-01-03")
        self.client.force_authenticate(self.parent)
        response = self.client.get("/api/expenses/export/")
        self.assertEqual(
            response.content.decode("utf-8-sig").splitlines(),
            ["Date,Title,Category,Amount", "2026-01-03,Café,Food,7.00", "2026-01-02,'=1+1,Other,5.00"],
        )
        self.assertEqual(len(self.client.get("/api/expenses/export/", {"search": "caf"}).content.splitlines()), 2)
