from django.conf import settings
from django.contrib.auth.models import update_last_login
from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import generics, serializers
from rest_framework.exceptions import NotFound, PermissionDenied
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .google import get_or_create_user, verify_credential
from .models import User
from .serializers import (
    ChangePasswordSerializer,
    GoogleLoginSerializer,
    LoginSerializer,
    ProfileSerializer,
    RefreshSerializer,
    RegisterUserSerializer,
    SessionSerializer,
    UserSerializer,
)


def session_for(user):
    refresh = RefreshToken.for_user(user)
    return {
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'user': UserSerializer(user).data,
    }


class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = ProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    @extend_schema(request=ChangePasswordSerializer, responses=SessionSerializer)
    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data['new_password'])
        request.user.save(update_fields=['password'])
        # Older tokens stop working, so this device needs new ones
        return Response(session_for(request.user))


class PremiumView(APIView):
    """Switches premium on and off. A demo: there is no payment yet."""

    permission_classes = [IsAuthenticated]

    @extend_schema(request=None, responses=UserSerializer)
    def post(self, request):
        if not settings.DEMO_PREMIUM:
            raise PermissionDenied('Premium cannot be bought yet.')
        return self.set_role(request.user, 'premium')

    @extend_schema(responses=UserSerializer)
    def delete(self, request):
        return self.set_role(request.user, 'normal')

    def set_role(self, user, role):
        if user.role != 'admin': # Admins have premium already
            user.role = role
            user.save(update_fields=['role'])
        return Response(UserSerializer(user).data)


class RegisterUserView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = RegisterUserSerializer


@extend_schema(responses=SessionSerializer)
class LoginUserView(TokenObtainPairView):
    serializer_class = LoginSerializer


class RefreshTokenView(TokenRefreshView):
    serializer_class = RefreshSerializer


class GoogleLoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    @extend_schema(responses=inline_serializer('GoogleConfig', {
        'client_id': serializers.CharField(allow_null=True),
    }))
    def get(self, request):
        """Tells the frontend whether Google sign-in is set up."""
        return Response({'client_id': settings.GOOGLE_CLIENT_ID or None})

    @extend_schema(request=GoogleLoginSerializer, responses=SessionSerializer)
    def post(self, request):
        if not settings.GOOGLE_CLIENT_ID:
            raise NotFound('Google sign-in is not set up.')
        serializer = GoogleLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        details = verify_credential(serializer.validated_data['credential'])
        user = get_or_create_user(details, serializer.validated_data.get('password'))
        update_last_login(None, user)
        return Response(session_for(user))
