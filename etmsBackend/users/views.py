from django.shortcuts import render,HttpResponse
from django.views.generic import CreateView
# from rest_framework import generics
from users.models import CustomUser

# Create your views here.

class UserCreateView(CreateView):
    pass
    model = CustomUser
    fields = ['name', 'email','role']


