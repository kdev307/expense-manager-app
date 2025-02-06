from rest_framework import generics
from .models import User
from .serializers import RegisterUserSerializer
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth.hashers import make_password
from rest_framework import status
from rest_framework.response import Response

# Create your views here.

class RegisterUserView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = RegisterUserSerializer

class LoginUserView(TokenObtainPairView):
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        print("Incoming data:", request.data)
        email = request.data.get('username')
        response = super().post(request, *args, **kwargs)
        try:
            user = User.objects.get(email=email)
            print(f"User found: {user.first_name} {user.last_name}")
            response.data['name'] = f"{user.first_name} {user.last_name}"
        except User.DoesNotExist:
            print(f"No user found with email: {email}")
            response.data['name'] = ""
        
        return response
