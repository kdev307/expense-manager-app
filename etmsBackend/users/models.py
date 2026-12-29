from django.contrib.auth.models import AbstractUser
from django.db import models

# Create your models here.

class User(AbstractUser):
    ROLE_CHOICES = (('admin','Admin'), ('normal', 'Normal'), ('premium', 'Premium'))
    email = models.EmailField(
        'email address',
        unique=True,
        error_messages={'unique': 'An account with this email already exists.'},
    )
    # Google's permanent ID for the user. Emails can change, this does not.
    google_id = models.CharField(max_length=255, unique=True, null=True, blank=True, editable=False)
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='normal') 
