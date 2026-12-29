import contextlib
import io

from rest_framework.test import APITestCase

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


class LoginTests(APITestCase):
    def test_login_works_and_does_not_print_the_password(self):
        User.objects.create_user(username="jo@example.com", email="jo@example.com", password=PASSWORD)
        output = io.StringIO()
        with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
            response = self.client.post("/users/login/", {"username": "jo@example.com", "password": PASSWORD})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["user"]["email"], "jo@example.com")
        self.assertNotIn(PASSWORD, output.getvalue())
