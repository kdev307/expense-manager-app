from datetime import date

from django.db import transaction
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import generics
from rest_framework.exceptions import NotAuthenticated, PermissionDenied
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from users.permissions import IsPremium

from .emails import send_invitation
from .models import Connection
from .reports import send_report
from .serializers import ConnectionSerializer, InvitationSerializer, SendReportSerializer


class EmailThrottle(ScopedRateThrottle):
    """Limits requests that send an email."""

    scope = 'email'

    def allow_request(self, request, view):
        view.throttle_scope = self.scope
        return request.method != 'POST' or super().allow_request(request, view)


class ConnectionList(generics.ListCreateAPIView):
    """People who can follow your expenses, and accounts that you can follow."""

    serializer_class = ConnectionSerializer
    throttle_classes = [EmailThrottle]
    queryset = Connection.objects.none()

    def get_permissions(self):
        # Without premium, connections set up by others can still be seen
        return [IsAuthenticated(), IsPremium()] if self.request.method == 'POST' else [IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        connections = Connection.objects.owned_by(user) | Connection.objects.viewed_by(user)
        return connections.open().select_related('created_by', 'invited_user').order_by('id')

    @transaction.atomic # Not saved if the email cannot be sent
    def perform_create(self, serializer):
        # An invitation that ran out would otherwise block a new one
        Connection.objects.filter(
            created_by=self.request.user, accepted_at=None,
            direction=serializer.validated_data['direction'], email__iexact=serializer.validated_data['email'],
        ).delete()
        send_invitation(serializer.save(created_by=self.request.user))


class ConnectionDetail(generics.DestroyAPIView):
    """Either person can end a connection."""

    serializer_class = ConnectionSerializer
    queryset = Connection.objects.none()

    def get_queryset(self):
        user = self.request.user
        return Connection.objects.owned_by(user) | Connection.objects.viewed_by(user)


class InvitationView(generics.RetrieveDestroyAPIView):
    """Opened from an email. The secret token shows that it belongs to the caller."""

    permission_classes = [AllowAny]
    serializer_class = InvitationSerializer
    queryset = Connection.objects.open().select_related('created_by')
    lookup_field = 'token'

    @extend_schema(request=None, responses=InvitationSerializer)
    def post(self, request, token):
        """Accepts the invitation."""
        connection = self.get_object()
        if connection.accepted_at is None:
            if connection.needs_account:
                if not request.user.is_authenticated:
                    raise NotAuthenticated('Log in to accept.')
                if request.user.email.lower() != connection.email.lower():
                    raise PermissionDenied(f'Log in as {connection.email} to accept.')
                connection.invited_user = request.user
            connection.accepted_at = timezone.now()
            connection.save(update_fields=['invited_user', 'accepted_at'])
        return Response(self.get_serializer(connection).data)


class SendReportView(APIView):
    """Emails you the report of one month."""

    permission_classes = [IsAuthenticated, IsPremium]
    throttle_classes = [EmailThrottle]

    @extend_schema(request=SendReportSerializer, responses={204: None})
    def post(self, request):
        serializer = SendReportSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        month = date.fromisoformat(f"{serializer.validated_data['month']}-01")
        send_report(request.user, request.user.email, month)
        return Response(status=204)
