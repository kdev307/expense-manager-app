from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import User

class UserSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'name', 'role']

    def get_name(self, obj):
        return obj.get_full_name() or obj.email.split('@')[0]


class RegisterUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'first_name', 'last_name', 'email', 'password']
        extra_kwargs = {"password": {"write_only": True}}

    def validate(self, attrs):
        # The user is passed so passwords similar to the name or email are rejected
        user = User(**{key: value for key, value in attrs.items() if key != 'password'})
        try:
            validate_password(attrs['password'], user=user)
        except DjangoValidationError as error:
            raise serializers.ValidationError({'password': error.messages})
        return attrs

    def create(self, validated_data):
        email = validated_data.get('email')
        first_name = validated_data.get('first_name')
        last_name = validated_data.get('last_name')
        password = validated_data.get('password')
        validated_data['username'] = email  # Set email as username

        # Create user with the provided fields
        user = User.objects.create_user(
            email=email,
            first_name=first_name,
            last_name=last_name,
            password=password,
            username=email,
        )
        return user



class LoginSerializer(TokenObtainPairSerializer):
    """Adds the user to the tokens. The email is sent as the username."""

    def validate(self, attrs):
        return {**super().validate(attrs), 'user': UserSerializer(self.user).data}


class GoogleLoginSerializer(serializers.Serializer):
    credential = serializers.CharField()
    # Only needed to connect Google to an account that already has a password
    password = serializers.CharField(required=False, trim_whitespace=False)
