from django.conf import settings
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db.models import Q
from rest_framework import serializers
from rest_framework_simplejwt.exceptions import AuthenticationFailed
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer, TokenRefreshSerializer
from rest_framework_simplejwt.settings import api_settings
from rest_framework_simplejwt.utils import get_md5_hash_password
from .models import User

def check_email_is_free(email, others):
    # The email becomes the username, so it must not be in use as either
    if others.filter(Q(email__iexact=email) | Q(username__iexact=email)).exists():
        raise serializers.ValidationError('An account with this email already exists.')
    return email


class UserSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'name', 'role']

    def get_name(self, obj) -> str:
        return obj.get_full_name() or obj.email.split('@')[0]


class ProfileSerializer(UserSerializer):
    """The user's own details. Only the name and email can be changed."""

    current_password = serializers.CharField(write_only=True, required=False, trim_whitespace=False)
    has_password = serializers.BooleanField(source='has_usable_password', read_only=True)
    uses_google = serializers.SerializerMethodField()
    can_upgrade = serializers.SerializerMethodField(help_text='Whether premium can be switched on')

    class Meta(UserSerializer.Meta):
        fields = [
            *UserSerializer.Meta.fields, 'first_name', 'last_name',
            'has_password', 'uses_google', 'can_upgrade', 'monthly_report', 'date_joined', 'current_password',
        ]
        read_only_fields = ['username', 'role', 'date_joined']
        extra_kwargs = {
            'first_name': {'required': True, 'allow_blank': False},
            'last_name': {'required': True, 'allow_blank': False},
        }

    def get_can_upgrade(self, user) -> bool:
        return settings.DEMO_PREMIUM and not user.is_premium

    def validate_monthly_report(self, value):
        if value and not self.instance.is_premium:
            raise serializers.ValidationError('This needs premium.')
        return value

    def get_uses_google(self, user) -> bool:
        return bool(user.google_id)

    def validate_email(self, email):
        return check_email_is_free(email, User.objects.exclude(pk=self.instance.pk))

    def validate(self, attrs):
        password = attrs.pop('current_password', '')
        if attrs.get('email', self.instance.email) != self.instance.email:
            # The email is used to log in, so an unlocked screen is not enough to change it
            if not self.instance.has_usable_password():
                raise serializers.ValidationError({'email': ['Set a password before changing your email.']})
            if not self.instance.check_password(password):
                raise serializers.ValidationError({'current_password': ['Wrong password.']})
            attrs['username'] = attrs['email']
        return attrs


class ChangePasswordSerializer(serializers.Serializer):
    # Not needed by accounts that have only used Google so far
    current_password = serializers.CharField(required=False, allow_blank=True, trim_whitespace=False)
    new_password = serializers.CharField(trim_whitespace=False)

    def validate(self, attrs):
        user = self.context['request'].user
        if user.has_usable_password() and not user.check_password(attrs.get('current_password', '')):
            raise serializers.ValidationError({'current_password': ['Wrong password.']})
        try:
            validate_password(attrs['new_password'], user=user)
        except DjangoValidationError as error:
            raise serializers.ValidationError({'new_password': error.messages})
        return attrs


class RegisterUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'first_name', 'last_name', 'email', 'password']
        extra_kwargs = {"password": {"write_only": True}}

    def validate_email(self, email):
        return check_email_is_free(email, User.objects.all())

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


class SessionSerializer(serializers.Serializer):
    """What logging in returns. Only used to describe it in the API docs."""

    access = serializers.CharField()
    refresh = serializers.CharField()
    user = UserSerializer()


class RefreshSerializer(TokenRefreshSerializer):
    """Rejects sessions from before the last password change."""

    def validate(self, attrs):
        token = self.token_class(attrs['refresh'])
        user = User.objects.filter(pk=token.get(api_settings.USER_ID_CLAIM)).first()
        if user is None or token.get(api_settings.REVOKE_TOKEN_CLAIM) != get_md5_hash_password(user.password):
            raise AuthenticationFailed('Log in again.')
        return super().validate(attrs)


class GoogleLoginSerializer(serializers.Serializer):
    credential = serializers.CharField()
    # Only needed to connect Google to an account that already has a password
    password = serializers.CharField(required=False, trim_whitespace=False)
