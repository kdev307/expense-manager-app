from decimal import Decimal

from django.core.validators import MinValueValidator
from django.db import models
from django.conf import settings
from django.utils import timezone
# from django.contrib import User

# Create your models here.

class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)

    class Meta:
        ordering = ['name']
        verbose_name_plural = 'categories'

    def __str__(self):
        return self.name

class Expense(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    title = models.TextField(blank=True, null=True)
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True)
    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))],
    )
    date = models.DateField(default=timezone.localdate)

    class Meta:
        indexes = [models.Index(fields=['user', '-date', '-id'], name='expense_user_newest')]

    def __str__(self):
        return f"{self.user.username} - {self.amount}"
