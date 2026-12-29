from datetime import date, timedelta

from django.utils import timezone
from rest_framework import serializers
from .models import Expense, Category

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'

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
