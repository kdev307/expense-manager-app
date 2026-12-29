from datetime import timedelta

from django.contrib.auth import get_user_model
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
        self.assertEqual([e["title"] for e in self.client.get("/api/expenses/").data], ["Lunch"])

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
