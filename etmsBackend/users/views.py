from django.conf import settings
from django.contrib.auth.models import update_last_login
from rest_framework import generics
from rest_framework.exceptions import NotFound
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

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data['new_password'])
        request.user.save(update_fields=['password'])
        # Older tokens stop working, so this device needs new ones
        return Response(session_for(request.user))


class RegisterUserView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = RegisterUserSerializer


class LoginUserView(TokenObtainPairView):
    serializer_class = LoginSerializer


class RefreshTokenView(TokenRefreshView):
    serializer_class = RefreshSerializer


class GoogleLoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        """Tells the frontend whether Google sign-in is set up."""
        return Response({'client_id': settings.GOOGLE_CLIENT_ID or None})

    def post(self, request):
        if not settings.GOOGLE_CLIENT_ID:
            raise NotFound('Google sign-in is not set up.')
        serializer = GoogleLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        details = verify_credential(serializer.validated_data['credential'])
        user = get_or_create_user(details, serializer.validated_data.get('password'))
        update_last_login(None, user)
        return Response(session_for(user))
