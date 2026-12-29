import contextlib
import io
from unittest import mock

from django.core.management import CommandError, call_command
from django.test import TestCase, override_settings
from django.utils import timezone
from google.auth.exceptions import TransportError
from rest_framework.test import APITestCase

from expenses.models import Category, Expense

from .models import User

PASSWORD = "Demo-pass-2468"


class RegisterTests(APITestCase):
    def register(self, password):
        return self.client.post("/users/register/", {
            "first_name": "Jonathan",
            "last_name": "Doe",
            "email": "jonathan@example.com",
            "password": password,
        })

    def test_strong_password_is_accepted(self):
        response = self.register(PASSWORD)
        self.assertEqual(response.status_code, 201)
        self.assertNotIn("password", response.data)

    def test_weak_passwords_are_rejected_with_a_reason(self):
        for password in ["1", "password123", "8462951730", "jonathan1"]:
            with self.subTest(password=password):
                response = self.register(password)
                self.assertEqual(response.status_code, 400)
                self.assertTrue(response.data["password"])
        self.assertFalse(User.objects.exists())

    def test_duplicate_email_is_rejected_with_a_reason(self):
        self.register(PASSWORD)
        response = self.register(PASSWORD)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["email"], ["An account with this email already exists."])

    def test_long_emails_work_and_too_long_ones_are_explained(self):
        for length, status in [(60, 201), (63, 400)]:
            email = f"{'a' * 60}@{'b' * 63}.{'c' * 63}.{'d' * length}.com"
            with self.subTest(length=len(email)):
                response = self.client.post("/users/register/", {
                    "first_name": "Jo", "last_name": "Doe", "email": email, "password": PASSWORD,
                })
                self.assertEqual(response.status_code, status)
        login = self.client.post("/users/login/", {"username": User.objects.get().email, "password": PASSWORD})
        self.assertEqual(login.status_code, 200)

    def test_email_used_as_another_username_is_rejected(self):
        User.objects.create_user(username="jonathan@example.com", email="old@example.com")
        self.assertIn("email", self.register(PASSWORD).data)

    def test_email_is_required(self):
        response = self.client.post("/users/register/", {"first_name": "Jo", "password": PASSWORD})
        self.assertEqual(response.status_code, 400)
        self.assertIn("email", response.data)


class ProfileTests(APITestCase):
    def test_profile_returns_the_logged_in_user(self):
        user = User.objects.create_user(
            username="jo@example.com", email="jo@example.com", password=PASSWORD,
            first_name="Jo", last_name="Doe",
        )
        self.client.force_authenticate(user)
        response = self.client.get("/users/profile/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["email"], "jo@example.com")
        self.assertEqual(response.data["name"], "Jo Doe")

    def test_profile_requires_login(self):
        self.assertEqual(self.client.get("/users/profile/").status_code, 401)
        self.assertEqual(self.client.post("/users/password/", {}).status_code, 401)


class EditProfileTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="jo@example.com", email="jo@example.com", password=PASSWORD,
            first_name="Jo", last_name="Doe",
        )
        self.session = self.log_in("jo@example.com", PASSWORD).data
        self.use(self.session)

    def log_in(self, email, password):
        return self.client.post("/users/login/", {"username": email, "password": password})

    def use(self, session):
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {session['access']}")

    def edit(self, **data):
        return self.client.patch("/users/profile/", data)

    def test_name_can_be_changed_but_not_the_role(self):
        response = self.edit(first_name="Joan", role="admin", username="x", is_staff=True)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["name"], "Joan Doe")
        self.user.refresh_from_db()
        self.assertEqual((self.user.role, self.user.username, self.user.is_staff), ("normal", "jo@example.com", False))
        self.assertEqual(self.edit(first_name=" ").status_code, 400)

    def test_email_change_needs_the_password_and_changes_the_login(self):
        for password in [{}, {"current_password": "wrong"}]:
            response = self.edit(email="new@example.com", **password)
            self.assertEqual(response.status_code, 400)
            self.assertIn("current_password", response.data)
        response = self.edit(email="new@example.com", current_password=PASSWORD)
        self.assertEqual(response.status_code, 200)
        self.assertNotIn("current_password", response.data)
        self.client.credentials()
        self.assertEqual(self.log_in("new@example.com", PASSWORD).status_code, 200)
        self.assertEqual(self.log_in("jo@example.com", PASSWORD).status_code, 401)

    def test_email_of_another_account_is_rejected(self):
        User.objects.create_user(username="sam@example.com", email="sam@example.com")
        response = self.edit(email="Sam@example.com", current_password=PASSWORD)
        self.assertEqual(response.data["email"], ["An account with this email already exists."])

    def test_password_change_logs_out_other_devices_only(self):
        response = self.client.post("/users/password/", {"current_password": PASSWORD, "new_password": "Other-pass-1357"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.client.get("/users/profile/").status_code, 401)
        self.assertEqual(self.client.post("/users/token/refresh/", {"refresh": self.session["refresh"]}).status_code, 401)

        self.use(response.data)
        self.assertEqual(self.client.get("/users/profile/").status_code, 200)
        self.assertEqual(self.client.post("/users/token/refresh/", {"refresh": response.data["refresh"]}).status_code, 200)

    def test_bad_password_changes_are_explained(self):
        for field, data in [
            ("current_password", {"current_password": "wrong", "new_password": "Other-pass-1357"}),
            ("current_password", {"new_password": "Other-pass-1357"}),
            ("new_password", {"current_password": PASSWORD, "new_password": "1"}),
        ]:
            with self.subTest(data=data):
                response = self.client.post("/users/password/", data)
                self.assertEqual(response.status_code, 400)
                self.assertIn(field, response.data)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password(PASSWORD))

    def test_google_accounts_can_set_a_password(self):
        user = User.objects.create_user(username="g@example.com", email="g@example.com", google_id="g")
        self.client.credentials()
        self.client.force_authenticate(user)
        profile = self.client.get("/users/profile/").data
        self.assertEqual((profile["has_password"], profile["uses_google"]), (False, True))
        self.assertIn("email", self.edit(email="new@example.com").data)
        self.assertEqual(self.client.post("/users/password/", {"new_password": PASSWORD}).status_code, 200)
        user.refresh_from_db()
        self.assertTrue(user.check_password(PASSWORD))


class LoginTests(APITestCase):
    def test_login_works_and_does_not_print_the_password(self):
        User.objects.create_user(username="jo@example.com", email="jo@example.com", password=PASSWORD)
        output = io.StringIO()
        with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
            response = self.client.post("/users/login/", {"username": "jo@example.com", "password": PASSWORD})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["user"]["email"], "jo@example.com")
        self.assertNotIn(PASSWORD, output.getvalue())

    def test_wrong_password_is_rejected(self):
        User.objects.create_user(username="jo@example.com", email="jo@example.com", password=PASSWORD)
        response = self.client.post("/users/login/", {"username": "jo@example.com", "password": "wrong"})
        self.assertEqual(response.status_code, 401)

    def test_refresh_token_gives_a_new_access_token(self):
        User.objects.create_user(username="jo@example.com", email="jo@example.com", password=PASSWORD)
        login = self.client.post("/users/login/", {"username": "jo@example.com", "password": PASSWORD})
        response = self.client.post("/users/token/refresh/", {"refresh": login.data["refresh"]})
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)


@override_settings(GOOGLE_CLIENT_ID="test-client-id")
class GoogleLoginTests(APITestCase):
    DETAILS = {
        "sub": "google-123", "email": "jo@example.com", "email_verified": True,
        "given_name": "Jo", "family_name": "Doe",
    }

    def log_in(self, details=None, error=None, **data):
        with mock.patch(
            "users.google.id_token.verify_oauth2_token",
            return_value={**self.DETAILS, **(details or {})}, side_effect=error,
        ) as verify:
            response = self.client.post("/users/google/", {"credential": "token", **data})
        if verify.called:
            self.assertEqual(verify.call_args.args[2], "test-client-id")
        return response

    def test_first_login_creates_an_account_and_the_next_reuses_it(self):
        response = self.log_in()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["user"]["name"], "Jo Doe")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['access']}")
        self.assertEqual(self.client.get("/users/profile/").status_code, 200)

        # Still the same account after the Google email changes
        self.assertEqual(self.log_in({"email": "new@example.com"}).status_code, 200)
        self.assertFalse(User.objects.get().has_usable_password())

    def test_existing_account_is_only_connected_with_its_password(self):
        user = User.objects.create_user(username="Jo@example.com", email="Jo@example.com", password=PASSWORD)
        self.assertEqual(self.log_in().status_code, 409)
        response = self.log_in(password="wrong")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["password"], ["Wrong password."])
        user.refresh_from_db()
        self.assertIsNone(user.google_id)

        self.assertEqual(self.log_in(password=PASSWORD).data["user"]["id"], user.id)
        self.assertEqual(self.log_in().data["user"]["id"], user.id)

    def test_untrusted_logins_are_rejected(self):
        self.assertEqual(self.log_in(error=ValueError("bad token")).status_code, 403)
        self.assertEqual(self.log_in({"email_verified": False}).status_code, 403)
        self.assertEqual(self.client.post("/users/google/", {}).status_code, 400)
        self.assertFalse(User.objects.exists())

    def test_a_real_check_rejects_a_forged_token(self):
        response = self.client.post("/users/google/", {"credential": "not-a-token"})
        self.assertIn(response.status_code, [403, 503]) # 503 without internet access
        self.assertFalse(User.objects.exists())

    def test_disabled_accounts_cannot_log_in(self):
        self.log_in()
        User.objects.update(is_active=False)
        self.assertEqual(self.log_in().status_code, 403)

    def test_google_being_down_is_not_a_failed_login(self):
        self.assertEqual(self.log_in(error=TransportError()).status_code, 503)

    def test_it_is_optional(self):
        self.assertEqual(self.client.get("/users/google/").data, {"client_id": "test-client-id"})
        with override_settings(GOOGLE_CLIENT_ID=""):
            self.assertEqual(self.client.get("/users/google/").data, {"client_id": None})
            self.assertEqual(self.log_in().status_code, 404)


class AdminTests(TestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser(username="admin@example.com", email="admin@example.com", password=PASSWORD)
        self.client.force_login(self.admin)
        category, _ = Category.objects.get_or_create(name="Food")
        self.expense = Expense.objects.create(user=self.admin, title="Tea", category=category, amount=20)

    def test_every_page_opens(self):
        pages = ["/admin/", "/admin/?q=x"]
        for model, pk in [("users/user", self.admin.pk), ("expenses/expense", self.expense.pk), ("expenses/category", self.expense.category_id)]:
            pages += [f"/admin/{model}/", f"/admin/{model}/?q=a", f"/admin/{model}/add/", f"/admin/{model}/{pk}/change/"]
        for page in pages:
            with self.subTest(page=page):
                self.assertEqual(self.client.get(page).status_code, 200)

    def test_users_added_in_the_admin_can_log_in(self):
        response = self.client.post("/admin/users/user/add/", {
            "email": "new@example.com", "first_name": "New", "last_name": "User", "role": "normal",
            "password1": PASSWORD, "password2": PASSWORD, "usable_password": "true",
        })
        self.assertEqual(response.status_code, 302)
        response = self.client.post("/users/login/", {"username": "new@example.com", "password": PASSWORD})
        self.assertEqual(response.status_code, 200)

    def test_normal_users_cannot_open_the_admin(self):
        self.client.force_login(User.objects.create_user(username="jo", email="jo@example.com"))
        self.assertEqual(self.client.get("/admin/").status_code, 302)


class SeedDemoTests(TestCase):
    def seed(self, **options):
        call_command("seed_demo", stdout=io.StringIO(), **options)

    @override_settings(DEBUG=True)
    def test_adds_several_months_and_never_overwrites_by_accident(self):
        self.seed(months=6)
        expenses = Expense.objects.filter(user__email="demo@example.com")
        self.assertEqual(expenses.dates("date", "month").count(), 6)
        self.assertFalse(expenses.filter(date__gt=timezone.localdate()).exists())
        count = expenses.count()
        with self.assertRaises(CommandError):
            self.seed(months=6)
        self.seed(months=6, replace=True)
        self.assertEqual(expenses.count(), count)

    def test_is_refused_outside_development(self):
        with self.assertRaises(CommandError):
            self.seed()
        self.assertFalse(User.objects.exists())
