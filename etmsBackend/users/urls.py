from django.urls import path

from .views import (
    ChangePasswordView,
    GoogleLoginView,
    LoginUserView,
    PremiumView,
    RefreshTokenView,
    RegisterUserView,
    UserProfileView,
)

urlpatterns = [
    path('register/', RegisterUserView.as_view(), name='register_user'),
    path('login/', LoginUserView.as_view(), name='login_user'),
    path('google/', GoogleLoginView.as_view(), name='google_login'),
    path('token/refresh/', RefreshTokenView.as_view(), name='token_refresh'),
    path('profile/', UserProfileView.as_view(), name='user_data'),
    path('premium/', PremiumView.as_view(), name='premium'),
    path('password/', ChangePasswordView.as_view(), name='change_password'),
]
