from django.contrib.auth.models import AbstractUser
from django.db import models

# Admins can use everything
PREMIUM_ROLES = ['premium', 'admin']

class User(AbstractUser):
    ROLE_CHOICES = (('admin','Admin'), ('normal', 'Normal'), ('premium', 'Premium'))
    # The email is used as the username, so it must be able to hold one
    username = models.CharField(
        max_length=254,
        unique=True,
        validators=[AbstractUser.username_validator],
        error_messages={'unique': 'A user with that username already exists.'},
    )
    email = models.EmailField(
        'email address',
        unique=True,
        error_messages={'unique': 'An account with this email already exists.'},
    )
    # Google's permanent ID for the user. Emails can change, this does not.
    google_id = models.CharField(max_length=255, unique=True, null=True, blank=True, editable=False)
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='normal')
    monthly_report = models.BooleanField('emails themselves the monthly report', default=False)

    @property
    def is_premium(self):
        return self.role in PREMIUM_ROLES

