from django_filters import rest_framework as filters
from rest_framework.filters import OrderingFilter

from .models import Category, Expense


class ExpenseFilter(filters.FilterSet):
    category = filters.ModelChoiceFilter(
        queryset=Category.objects.all(), null_value="none", null_label="Other",
        help_text='A category ID, or "none" for expenses without one',
    )
    date_from = filters.DateFilter(field_name="date", lookup_expr="gte", help_text="First day to include")
    date_to = filters.DateFilter(field_name="date", lookup_expr="lte", help_text="Last day to include")

    class Meta:
        model = Expense
        fields = []


class StableOrderingFilter(OrderingFilter):
    """Orders equal rows newest first, so that none are repeated or skipped between pages."""

    def filter_queryset(self, request, queryset, view):
        return queryset.order_by(*self.get_ordering(request, queryset, view), "-id")
