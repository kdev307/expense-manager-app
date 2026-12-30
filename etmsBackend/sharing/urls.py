from django.urls import path

from .views import ConnectionDetail, ConnectionList, InvitationView, SendReportView

urlpatterns = [
    path('connections/', ConnectionList.as_view(), name='connection-list'),
    path('connections/<int:pk>/', ConnectionDetail.as_view(), name='connection-detail'),
    path('invitations/<str:token>/', InvitationView.as_view(), name='invitation'),
    path('reports/send/', SendReportView.as_view(), name='send-report'),
]
