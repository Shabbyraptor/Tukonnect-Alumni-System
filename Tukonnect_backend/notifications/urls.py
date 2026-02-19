from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
# router.register(r'notifications', views.NotificationViewSet)

urlpatterns = [
    path('', include(router.urls)),
    
    # Notification endpoints
    path('', views.NotificationListView.as_view(), name='notification-list'),
    path('stats/', views.NotificationStatsView.as_view(), name='notification-stats'),
    path('create/', views.NotificationCreateView.as_view(), name='notification-create'),
    path('bulk-create/', views.NotificationBulkCreateView.as_view(), name='notification-bulk-create'),
    path('mark-all-read/', views.NotificationMarkAllAsReadView.as_view(), name='notification-mark-all-read'),
    path('delete-all/', views.delete_all_notifications, name='notification-delete-all'),
    
    # Individual notification endpoints
    path('<int:notification_id>/', views.NotificationDetailView.as_view(), name='notification-detail'),
    path('<int:notification_id>/mark-read/', views.NotificationMarkAsReadView.as_view(), name='notification-mark-read'),
    path('<int:notification_id>/delete/', views.delete_notification, name='notification-delete'),
]
