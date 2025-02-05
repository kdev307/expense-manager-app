from django.urls import path
# from .views import CustomTokenObtainView
# from rest_framework_simplejwt.views import TokenRefreshView
# from .views import RegisterUserView

from rest_framework_simplejwt.views import TokenObtainPairView

urlpatterns = [
    # path('login/', CustomTokenObtainView.as_view(), name='login'),
    # path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    # path('register/', view=RegisterUserView.as_view(), name='register-user')
    path('login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
]