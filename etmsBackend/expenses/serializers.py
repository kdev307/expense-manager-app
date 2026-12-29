from datetime import date, timedelta

from django.utils import timezone
from rest_framework import serializers
from .models import Expense, Category

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'

class CategoryTotalSerializer(serializers.Serializer):
    category = serializers.CharField(allow_null=True)
    amount = serializers.DecimalField(max_digits=20, decimal_places=2)


class DayTotalSerializer(serializers.Serializer):
    date = serializers.DateField()
    amount = serializers.DecimalField(max_digits=20, decimal_places=2)


class SummarySerializer(serializers.Serializer):
    month = serializers.CharField(help_text="YYYY-MM")
    earliest_date = serializers.DateField(allow_null=True, help_text="Date of the oldest expense of all")
    count = serializers.IntegerField(help_text="Expenses in the month")
    categories = CategoryTotalSerializer(many=True, help_text="Totals for the month, highest first")
    days = DayTotalSerializer(many=True, help_text="Daily totals for the month and the 5 before it")


class ExpenseSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    user = serializers.HiddenField(default=serializers.CurrentUserDefault()) 

    class Meta:
        model = Expense
        fields = ["id", "user", "title", "category", "category_name", "amount", "date"]

    def validate_date(self, value):
        # The server uses UTC, where it can still be yesterday for the user
        if value > timezone.localdate() + timedelta(days=1):
            raise serializers.ValidationError("The date cannot be in the future.")
        if value < date(2000, 1, 1):
            raise serializers.ValidationError("The date must be after 1999.")
        return value
