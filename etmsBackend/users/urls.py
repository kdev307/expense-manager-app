from django.urls import path, include
# from .views import CustomTokenObtainView
# from rest_framework_simplejwt.views import TokenRefreshView
from .views import RegisterUserView, LoginUserView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    # # path('login/', CustomTokenObtainView.as_view(), name='login'),
    # path('register/', RegisterUserView.as_view(), name='register_user'),
    # # path('token/', LoginUserView.as_view(), name='token_obtain_pair'),
    # path('token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    # path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    # path("api-auth/", include("rest_framework.urls")),
    path('register/', RegisterUserView.as_view(), name='register_user'),
    path('login/', LoginUserView.as_view(), name='login_user'),  # JWT login
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]