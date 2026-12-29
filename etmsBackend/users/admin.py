from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.models import Group
from django.db.models import Count, Sum
from unfold.admin import ModelAdmin
from unfold.decorators import display
from unfold.forms import AdminPasswordChangeForm, UserChangeForm, UserCreationForm

from .models import User

admin.site.unregister(Group) # Roles are used instead of groups


@admin.register(User)
class UserAdmin(BaseUserAdmin, ModelAdmin):
    form = UserChangeForm
    add_form = UserCreationForm
    change_password_form = AdminPasswordChangeForm

    list_display = ['email', 'full_name', 'show_role', 'expense_count', 'total_spent', 'uses_google', 'is_active', 'date_joined']
    list_filter = ['role', 'is_active', 'is_staff', 'date_joined']
    search_fields = ['email', 'first_name', 'last_name']
    ordering = ['-date_joined']
    readonly_fields = ['last_login', 'date_joined', 'uses_google']
    filter_horizontal = []
    fieldsets = [
        (None, {'fields': ['email', 'password']}),
        ('Profile', {'fields': ['first_name', 'last_name', 'role', 'uses_google']}),
        ('Access', {'fields': ['is_active', 'is_staff', 'is_superuser']}),
        ('Dates', {'fields': ['last_login', 'date_joined']}),
    ]
    add_fieldsets = [
        (None, {'fields': ['email', 'first_name', 'last_name', 'role', 'password1', 'password2']}),
    ]

    def get_queryset(self, request):
        return super().get_queryset(request).annotate(
            expense_count=Count('expense'), total_spent=Sum('expense__amount'),
        )

    def save_model(self, request, obj, form, change):
        obj.username = obj.email # Users log in with their email
        super().save_model(request, obj, form, change)

    @display(description='Name')
    def full_name(self, user):
        return user.get_full_name() or '-'

    @display(description='Role', ordering='role', label={'Admin': 'warning', 'Premium': 'success', 'Normal': 'info'})
    def show_role(self, user):
        return user.get_role_display()

    @display(description='Expenses', ordering='expense_count')
    def expense_count(self, user):
        return user.expense_count

    @display(description='Total spent', ordering='total_spent')
    def total_spent(self, user):
        return f'₹{user.total_spent or 0:,.2f}'

    @display(description='Google', boolean=True)
    def uses_google(self, user):
        return bool(user.google_id)
