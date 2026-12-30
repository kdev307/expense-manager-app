from drf_spectacular.utils import OpenApiParameter
from rest_framework.exceptions import NotFound, PermissionDenied

from .models import Connection

ACCOUNT_PARAMETER = OpenApiParameter(
    'account', int, description='ID of an account shared with you. Your own if left out',
)


def get_account(request, write=False):
    """The user whose expenses the request is about, if the caller may reach them."""
    value = request.query_params.get('account')
    if not value or value == str(request.user.pk):
        return request.user
    connections = Connection.objects.active().viewed_by(request.user).exclude(access=Connection.Access.REPORT)
    matches = [c for c in connections.select_related('created_by', 'invited_user') if str(c.owner.pk) == value]
    if not matches:
        raise NotFound('This account is not shared with you.')
    if write and not any(c.access == Connection.Access.MANAGE for c in matches):
        raise PermissionDenied('You can only view this account.')
    return matches[0].owner
