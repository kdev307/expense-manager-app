from django.contrib import admin
from unfold.admin import ModelAdmin

from .models import Connection, ReportDelivery


@admin.register(Connection)
class ConnectionAdmin(ModelAdmin):
    list_display = ['created_by', 'direction', 'email', 'access', 'accepted_at']
    list_filter = ['direction', 'access']
    list_select_related = ['created_by']
    search_fields = ['created_by__email', 'email']
    readonly_fields = ['created_at', 'accepted_at']
    autocomplete_fields = ['created_by', 'invited_user']

    def has_add_permission(self, request):
        return False # The other person has to agree


@admin.register(ReportDelivery)
class ReportDeliveryAdmin(ModelAdmin):
    list_display = ['owner', 'email', 'month', 'sent_at']
    list_select_related = ['owner']
    search_fields = ['owner__email', 'email']

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False
