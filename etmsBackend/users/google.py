from django.conf import settings
from google.auth.exceptions import GoogleAuthError, TransportError
from google.auth.transport import requests
from google.oauth2 import id_token
from rest_framework import exceptions, status

from .models import User


class GoogleUnavailable(exceptions.APIException):
    status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    default_detail = 'Google could not be reached.'


class PasswordRequired(exceptions.APIException):
    status_code = status.HTTP_409_CONFLICT
    default_detail = 'This email already has an account. Enter its password to connect Google.'


def verify_credential(credential):
    """Returns the details in a Google ID token, or raises if it is not genuine.

    Checks the signature, the expiry, and that it was issued by Google for this app.
    """
    try:
        details = id_token.verify_oauth2_token(credential, requests.Request(), settings.GOOGLE_CLIENT_ID)
    except TransportError as error:
        raise GoogleUnavailable() from error
    except (ValueError, GoogleAuthError) as error:
        raise exceptions.PermissionDenied('Google sign-in failed.') from error
    if not details.get('email') or not details.get('email_verified'):
        raise exceptions.PermissionDenied('Your Google email address is not verified.')
    return details


def get_or_create_user(details, password=None):
    user = User.objects.filter(google_id=details['sub']).first()
    if user is None:
        user = User.objects.filter(email__iexact=details['email']).first()
        if user is not None:
            # Sign-up does not verify emails, so a matching email alone does not
            # prove that both accounts belong to the same person.
            if password is None:
                raise PasswordRequired()
            if not user.check_password(password):
                raise exceptions.ValidationError({'password': ['Wrong password.']})
            user.google_id = details['sub']
            user.save(update_fields=['google_id'])
        else:
            # Without a password, the account can only be used through Google
            user = User.objects.create_user(
                username=details['email'],
                email=details['email'],
                first_name=details.get('given_name', '')[:150],
                last_name=details.get('family_name', '')[:150],
                google_id=details['sub'],
            )
    if not user.is_active:
        raise exceptions.PermissionDenied('This account is disabled.')
    return user
