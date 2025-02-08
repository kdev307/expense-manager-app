from rest_framework import generics
from .models import User
from .serializers import RegisterUserSerializer, UserSerializer
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth.hashers import make_password
from rest_framework import status

# Create your views here.

from .models import User

class UserProfileView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_user(self):
        return self.request.user


class RegisterUserView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = RegisterUserSerializer

class LoginUserView(TokenObtainPairView):
    permission_classes = [AllowAny]
    
class LoginUserView(TokenObtainPairView):
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        print("Incoming data:", request.data)
        email = request.data.get('username')
        response = super().post(request, *args, **kwargs)

        try:
            user = User.objects.get(email=email)
            print(f"User found: {user.first_name} {user.last_name}")

            response.data["user"] = {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "name": f"{user.first_name} {user.last_name}",
                "role": user.role,
            }

        except User.DoesNotExist:
            print(f"No user found with email: {email}")
            response.data["user"] = None

        return response

