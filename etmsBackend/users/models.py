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
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='normal') 
