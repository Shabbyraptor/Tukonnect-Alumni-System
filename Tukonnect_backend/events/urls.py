from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
# router.register(r'events', views.EventViewSet)

urlpatterns = [
    path('', include(router.urls)),
    
    # Event endpoints
    path('', views.EventListView.as_view(), name='event-list'),
    path('categories/', views.event_categories, name='event-categories'),
    path('stats/', views.EventStatsView.as_view(), name='event-stats'),
    path('my-events/', views.UserEventsView.as_view(), name='user-events'),
    
    # Event CRUD (admin only)
    path('create/', views.EventCreateView.as_view(), name='event-create'),
    path('<int:pk>/', views.EventDetailView.as_view(), name='event-detail'),
    path('<int:pk>/update/', views.EventUpdateView.as_view(), name='event-update'),
    path('<int:pk>/delete/', views.EventDeleteView.as_view(), name='event-delete'),
    
    # Event attendees
    path('<int:pk>/attendees/', views.EventAttendeesView.as_view(), name='event-attendees'),
    
    # RSVP endpoints
    path('<int:event_id>/rsvp/', views.RSVPCreateUpdateView.as_view(), name='event-rsvp'),
    path('<int:event_id>/rsvp/delete/', views.RSVPDeleteView.as_view(), name='event-rsvp-delete'),
    path('<int:event_id>/rsvp-status/', views.user_rsvp_status, name='user-rsvp-status'),
]
