import csv
from datetime import date

from django.db.models import F, Min, Sum
from django.http import HttpResponse
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import generics
from rest_framework.exceptions import ValidationError
from rest_framework.filters import SearchFilter
from rest_framework.permissions import SAFE_METHODS, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from sharing.access import ACCOUNT_PARAMETER, get_account
from users.permissions import IsPremium

from .filters import ExpenseFilter, StableOrderingFilter
from .models import Category, Expense
from .pagination import ExpensePagination
from .serializers import CategorySerializer, ExpenseSerializer, SummarySerializer

# Months of daily totals in a summary, including the chosen one
SUMMARY_MONTHS = 6


class CategoryListView(generics.ListAPIView):
    serializer_class = CategorySerializer
    queryset = Category.objects.all()


class OwnExpensesMixin:
    """Users can only reach their own expenses, and those of accounts shared with them."""

    serializer_class = ExpenseSerializer
    queryset = Expense.objects.select_related("category")

    def get_queryset(self):
        # The API docs are made without a request
        if getattr(self, "swagger_fake_view", False):
            return super().get_queryset().none()
        return super().get_queryset().filter(user=self.get_account())

    def get_account(self):
        return get_account(self.request, write=self.request.method not in SAFE_METHODS)


class FilteredExpensesMixin:
    filter_backends = [DjangoFilterBackend, SearchFilter, StableOrderingFilter]
    filterset_class = ExpenseFilter
    search_fields = ["title"]
    ordering_fields = ["date", "amount", "title"]
    ordering = ["-date"]


@extend_schema(parameters=[ACCOUNT_PARAMETER])
class ExpenseListCreate(OwnExpensesMixin, FilteredExpensesMixin, generics.ListCreateAPIView):
    pagination_class = ExpensePagination

    def perform_create(self, serializer):
        serializer.save(user=self.get_account())


@extend_schema(parameters=[ACCOUNT_PARAMETER], responses={(200, "text/csv"): str})
class ExpenseExport(OwnExpensesMixin, FilteredExpensesMixin, generics.ListAPIView):
    """All matching expenses as a CSV file. Needs premium."""

    permission_classes = [IsAuthenticated, IsPremium]
    pagination_class = None

    def list(self, request, *args, **kwargs):
        response = HttpResponse(content_type="text/csv; charset=utf-8")
        response["Content-Disposition"] = 'attachment; filename="expenses.csv"'
        response.write("\ufeff") # Makes Excel read it as UTF-8
        writer = csv.writer(response)
        writer.writerow(["Date", "Title", "Category", "Amount"])
        for expense in self.filter_queryset(self.get_queryset()):
            category = expense.category.name if expense.category else "Other"
            writer.writerow([expense.date, as_text(expense.title or ""), as_text(category), expense.amount])
        return response


def as_text(value):
    # Spreadsheets run cells that start like a formula, and others may have typed it
    return f"'{value}" if value.lstrip().startswith(("=", "+", "-", "@")) else value


@extend_schema(parameters=[ACCOUNT_PARAMETER])
class ExpenseDelete(OwnExpensesMixin, generics.DestroyAPIView):
    pass


@extend_schema(parameters=[ACCOUNT_PARAMETER])
class ExpenseEdit(OwnExpensesMixin, generics.UpdateAPIView):
    pass


def months_later(month, count):
    index = month.year * 12 + month.month - 1 + count
    return date(index // 12, index % 12 + 1, 1)


class ExpenseSummary(APIView):
    """Totals for one month, with the daily totals needed to compare it with earlier ones."""

    @extend_schema(
        parameters=[ACCOUNT_PARAMETER, OpenApiParameter("month", str, description="YYYY-MM. The current month if left out")],
        responses=SummarySerializer,
    )
    def get(self, request):
        month = self.get_month(request.query_params.get("month"))
        end = months_later(month, 1)
        expenses = Expense.objects.filter(user=get_account(request))
        in_month = expenses.filter(date__gte=month, date__lt=end)
        recent = expenses.filter(date__gte=months_later(month, 1 - SUMMARY_MONTHS), date__lt=end)
        return Response(SummarySerializer({
            "month": f"{month:%Y-%m}",
            "earliest_date": expenses.aggregate(earliest=Min("date"))["earliest"],
            "count": in_month.count(),
            "categories": in_month.values(name=F("category__name"))
                .annotate(total=Sum("amount")).order_by("-total", "name")
                .values(category=F("name"), amount=F("total")),
            "days": recent.values("date").annotate(total=Sum("amount")).order_by("date")
                .values("date", amount=F("total")),
        }).data)

    def get_month(self, value):
        if value is None:
            return timezone.localdate().replace(day=1)
        try:
            month = date.fromisoformat(f"{value}-01")
        except ValueError:
            month = None
        if month is None or not 2000 <= month.year < 9999:
            raise ValidationError({"month": ["Use a month such as 2026-12."]})
        return month
