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