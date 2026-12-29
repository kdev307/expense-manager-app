from django.contrib.auth import get_user_model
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
        self.assertEqual([e["title"] for e in self.client.get("/api/expenses/").data], ["Lunch"])

    def test_amount_must_be_positive(self):
        for amount in ["-5", "0"]:
            with self.subTest(amount=amount):
                response = self.create(amount=amount)
                self.assertEqual(response.status_code, 400)
                self.assertIn("amount", response.data)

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
        self.assertEqual(self.client.get("/api/expenses/").data, [])
        changes = {"title": "x", "category": self.food.id, "amount": "1"}
        self.assertEqual(self.client.put(f"/api/expenses/{expense_id}/", changes).status_code, 404)
        self.assertEqual(self.client.delete(f"/api/expenses/delete/{expense_id}/").status_code, 404)
        self.assertTrue(Expense.objects.filter(id=expense_id).exists())

    def test_login_is_required(self):
        self.client.force_authenticate(None)
        for url in ["/api/expenses/", "/api/categories/"]:
            with self.subTest(url=url):
                self.assertEqual(self.client.get(url).status_code, 401)
