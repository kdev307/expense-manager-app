from django.urls import path
from users import views

urlpatterns = [
    path('', view=views.UserCreateView.as_view())
]