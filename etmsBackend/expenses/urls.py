from django.urls import path

from .views import CategoryListView, ExpenseDelete, ExpenseEdit, ExpenseListCreate, ExpenseSummary

urlpatterns = [
    path("categories/", CategoryListView.as_view(), name="category-list"),
    path("expenses/", ExpenseListCreate.as_view(), name="expense-list-create"),
    path("expenses/summary/", ExpenseSummary.as_view(), name="expense-summary"),
    path("expenses/delete/<int:pk>/", ExpenseDelete.as_view(), name="expense-delete"),
    path("expenses/<int:pk>/", ExpenseEdit.as_view(), name="expense-edit"),
]
