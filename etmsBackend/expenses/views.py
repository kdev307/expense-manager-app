from datetime import date

from django.db.models import F, Min, Sum
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import generics
from rest_framework.exceptions import ValidationError
from rest_framework.filters import SearchFilter
from rest_framework.response import Response
from rest_framework.views import APIView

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
    """Users can only reach their own expenses."""

    serializer_class = ExpenseSerializer
    queryset = Expense.objects.select_related("category")

    def get_queryset(self):
        return super().get_queryset().filter(user=self.request.user)


class ExpenseListCreate(OwnExpensesMixin, generics.ListCreateAPIView):
    pagination_class = ExpensePagination
    filter_backends = [DjangoFilterBackend, SearchFilter, StableOrderingFilter]
    filterset_class = ExpenseFilter
    search_fields = ["title"]
    ordering_fields = ["date", "amount", "title"]
    ordering = ["-date"]


class ExpenseDelete(OwnExpensesMixin, generics.DestroyAPIView):
    pass


class ExpenseEdit(OwnExpensesMixin, generics.UpdateAPIView):
    pass


def months_later(month, count):
    index = month.year * 12 + month.month - 1 + count
    return date(index // 12, index % 12 + 1, 1)


class ExpenseSummary(APIView):
    """Totals for one month, with the daily totals needed to compare it with earlier ones."""

    @extend_schema(
        parameters=[OpenApiParameter("month", str, description="YYYY-MM. The current month if left out")],
        responses=SummarySerializer,
    )
    def get(self, request):
        month = self.get_month(request.query_params.get("month"))
        end = months_later(month, 1)
        expenses = Expense.objects.filter(user=request.user)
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
