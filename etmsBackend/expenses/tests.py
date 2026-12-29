import io
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.utils import timezone
from rest_framework.test import APITestCase

from .models import Category, Expense


class ExpenseTests(APITestCase):
    def setUp(self):
        User = get_user_model()
        self.user = User.objects.create_user(username="jo@example.com", email="jo@example.com")
        self.other = User.objects.create_user(username="sam@example.com", email="sam@example.com")
        self.food, _ = Category.objects.get_or_create(name="Food")
        self.bills, _ = Category.objects.get_or_create(name="Bills")
        self.client.force_authenticate(self.user)

    def create(self, **changes):
        data = {"title": "Lunch", "category": self.food.id, "amount": "100.00", **changes}
        return self.client.post("/api/expenses/", data)

    def test_create_and_list(self):
        response = self.create()
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["category_name"], "Food")
        self.assertEqual([e["title"] for e in self.client.get("/api/expenses/").data["results"]], ["Lunch"])

    def test_amount_must_be_positive(self):
        for amount in ["-5", "0"]:
            with self.subTest(amount=amount):
                response = self.create(amount=amount)
                self.assertEqual(response.status_code, 400)
                self.assertIn("amount", response.data)

    def test_date_can_be_chosen_and_changed(self):
        expense = self.create(date="2025-03-14").data
        self.assertEqual(expense["date"], "2025-03-14")
        url = f"/api/expenses/{expense['id']}/"
        changes = {"title": "Lunch", "category": self.food.id, "amount": "100"}
        self.assertEqual(self.client.put(url, {**changes, "date": "2025-02-01"}).data["date"], "2025-02-01")
        # Leaving the date out keeps it
        self.assertEqual(self.client.put(url, changes).data["date"], "2025-02-01")

    def test_date_is_today_unless_given(self):
        self.assertEqual(self.create().data["date"], str(timezone.localdate()))

    def test_impossible_dates_are_rejected(self):
        today = timezone.localdate()
        # It can already be tomorrow where the user is
        self.assertEqual(self.create(date=today + timedelta(days=1)).status_code, 201)
        for date in [today + timedelta(days=2), "1999-12-31", "2025-02-30"]:
            with self.subTest(date=date):
                response = self.create(date=date)
                self.assertEqual(response.status_code, 400)
                self.assertIn("date", response.data)

    def test_update_returns_the_updated_expense(self):
        expense_id = self.create().data["id"]
        response = self.client.put(
            f"/api/expenses/{expense_id}/",
            {"title": "Power", "category": self.bills.id, "amount": "250.50"},
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["category_name"], "Bills")
        self.assertEqual(response.data["amount"], "250.50")

    def test_delete(self):
        expense_id = self.create().data["id"]
        self.assertEqual(self.client.delete(f"/api/expenses/delete/{expense_id}/").status_code, 204)
        self.assertFalse(Expense.objects.exists())

    def test_users_cannot_reach_each_others_expenses(self):
        expense_id = self.create().data["id"]
        self.client.force_authenticate(self.other)
        self.assertEqual(self.client.get("/api/expenses/").data["results"], [])
        changes = {"title": "x", "category": self.food.id, "amount": "1"}
        self.assertEqual(self.client.put(f"/api/expenses/{expense_id}/", changes).status_code, 404)
        self.assertEqual(self.client.delete(f"/api/expenses/delete/{expense_id}/").status_code, 404)
        self.assertTrue(Expense.objects.filter(id=expense_id).exists())

    def test_login_is_required(self):
        self.client.force_authenticate(None)
        for url in ["/api/expenses/", "/api/expenses/summary/", "/api/categories/"]:
            with self.subTest(url=url):
                self.assertEqual(self.client.get(url).status_code, 401)


class ExpenseListTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(username="jo@example.com", email="jo@example.com")
        other = get_user_model().objects.create_user(username="sam@example.com", email="sam@example.com")
        self.food, _ = Category.objects.get_or_create(name="Food")
        self.bills, _ = Category.objects.get_or_create(name="Bills")
        self.client.force_authenticate(self.user)
        for title, category, amount, date in [
            ("Team lunch", self.food, 300, "2026-03-10"),
            ("Lunch box", self.food, 100, "2026-02-05"),
            ("Power", self.bills, 900, "2026-03-01"),
            ("Mystery", None, 50, "2025-12-31"),
        ]:
            Expense.objects.create(user=self.user, title=title, category=category, amount=amount, date=date)
        Expense.objects.create(user=other, title="Lunch of Sam", category=self.food, amount=7, date="2026-03-10")

    def titles(self, **params):
        response = self.client.get("/api/expenses/", params)
        self.assertEqual(response.status_code, 200)
        return [expense["title"] for expense in response.data["results"]]

    def test_search_and_filters(self):
        for params, expected in [
            ({}, ["Team lunch", "Power", "Lunch box", "Mystery"]),
            ({"search": "LUNCH"}, ["Team lunch", "Lunch box"]),
            ({"category": self.bills.id}, ["Power"]),
            ({"category": "none"}, ["Mystery"]),
            ({"date_from": "2026-02-05", "date_to": "2026-03-01"}, ["Power", "Lunch box"]),
            ({"search": "lunch", "date_from": "2026-03-01"}, ["Team lunch"]),
        ]:
            with self.subTest(params=params):
                self.assertEqual(self.titles(**params), expected)

    def test_sorting(self):
        self.assertEqual(self.titles(ordering="date")[0], "Mystery")
        self.assertEqual(self.titles(ordering="-amount")[0], "Power")
        self.assertEqual(self.titles(ordering="title")[0], "Lunch box")
        self.assertEqual(self.titles(ordering="user__password"), self.titles())

    def test_bad_filters_are_rejected(self):
        for params in [{"category": "999999"}, {"date_from": "soon"}]:
            with self.subTest(params=params):
                self.assertEqual(self.client.get("/api/expenses/", params).status_code, 400)

    def test_pages_cover_every_expense_once(self):
        Expense.objects.bulk_create(
            Expense(user=self.user, title=f"Same day {i}", amount=1, date="2026-01-01") for i in range(8)
        )
        pages = [self.client.get("/api/expenses/", {"page_size": 5, "page": page}).data for page in [1, 2, 3]]
        self.assertEqual([len(page["results"]) for page in pages], [5, 5, 2])
        self.assertEqual(len({e["id"] for page in pages for e in page["results"]}), 12)
        self.assertEqual((pages[0]["count"], pages[0]["pages"], pages[0]["total_amount"]), (12, 3, "1358.00"))
        self.assertEqual(self.client.get("/api/expenses/", {"page_size": 5, "page": 99}).data["page"], 3)

    def test_summary(self):
        data = self.client.get("/api/expenses/summary/", {"month": "2026-03"}).data
        self.assertEqual((data["month"], str(data["earliest_date"]), data["count"]), ("2026-03", "2025-12-31", 2))
        self.assertEqual([(c["category"], c["amount"]) for c in data["categories"]], [("Bills", "900.00"), ("Food", "300.00")])
        self.assertEqual(
            [(str(d["date"]), d["amount"]) for d in data["days"]],
            [("2025-12-31", "50.00"), ("2026-02-05", "100.00"), ("2026-03-01", "900.00"), ("2026-03-10", "300.00")],
        )
        # Six months back from June starts in January
        data = self.client.get("/api/expenses/summary/", {"month": "2026-06"}).data
        self.assertEqual((data["count"], len(data["days"]), data["categories"]), (0, 3, []))
        for month in ["", "2026", "2026-13", "0000-01"]:
            self.assertEqual(self.client.get("/api/expenses/summary/", {"month": month}).status_code, 400)
        self.assertEqual(self.client.get("/api/expenses/summary/").status_code, 200)


class ApiDocsTests(APITestCase):
    def test_every_endpoint_is_described_without_warnings(self):
        call_command("spectacular", "--validate", "--fail-on-warn", stdout=io.StringIO())

    def test_docs_page_opens(self):
        admin = get_user_model().objects.create_superuser(username="admin@example.com", email="admin@example.com")
        self.client.force_login(admin)
        for url in ["/api/docs/", "/api/schema/"]:
            with self.subTest(url=url):
                self.assertEqual(self.client.get(url).status_code, 200)
