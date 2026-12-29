from django.contrib import admin
from django.db.models import Count, Sum
from unfold.admin import ModelAdmin
from unfold.contrib.filters.admin import RangeDateFilter, RangeNumericFilter
from unfold.decorators import display

from .models import Category, Expense


@admin.register(Expense)
class ExpenseAdmin(ModelAdmin):
    list_display = ['title', 'user', 'show_category', 'show_amount', 'date']
    list_filter = ['category', ('date', RangeDateFilter), ('amount', RangeNumericFilter)]
    list_filter_submit = True
    list_select_related = ['user', 'category']
    search_fields = ['title', 'user__email']
    autocomplete_fields = ['user', 'category']
    readonly_fields = ['date']
    ordering = ['-date', '-id']
    list_per_page = 50

    @display(description='Category', ordering='category__name', label=True)
    def show_category(self, expense):
        return expense.category.name if expense.category else 'Other'

    @display(description='Amount', ordering='amount')
    def show_amount(self, expense):
        return f'₹{expense.amount:,.2f}'


@admin.register(Category)
class CategoryAdmin(ModelAdmin):
    list_display = ['name', 'expense_count', 'total_spent']
    search_fields = ['name']

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(
            expense_count=Count('expense'), total_spent=Sum('expense__amount'),
        )

    @display(description='Expenses', ordering='expense_count')
    def expense_count(self, category):
        return category.expense_count

    @display(description='Total spent', ordering='total_spent')
    def total_spent(self, category):
        return f'₹{category.total_spent or 0:,.2f}'
