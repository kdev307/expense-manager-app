from rest_framework.permissions import BasePermission


class IsPremium(BasePermission):
    message = 'This needs premium.'

    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.is_premium
