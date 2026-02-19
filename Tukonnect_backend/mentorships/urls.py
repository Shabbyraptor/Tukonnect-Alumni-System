from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
# router.register(r'mentorships', views.MentorshipViewSet)

urlpatterns = [
    path('', include(router.urls)),
    
    # Mentorship request endpoints
    path('requests/', views.MentorshipRequestListView.as_view(), name='mentorship-request-list'),
    path('requests/create/', views.MentorshipRequestCreateView.as_view(), name='mentorship-request-create'),
    path('requests/<int:pk>/', views.MentorshipRequestDetailView.as_view(), name='mentorship-request-detail'),
    path('requests/<int:request_id>/update/', views.MentorshipRequestUpdateView.as_view(), name='mentorship-request-update'),
    path('requests/pending/', views.pending_requests_for_mentor, name='pending-requests'),
    
    # Mentorship session endpoints
    path('sessions/', views.MentorshipSessionListView.as_view(), name='mentorship-session-list'),
    path('sessions/create/', views.MentorshipSessionCreateView.as_view(), name='mentorship-session-create'),
    path('sessions/<int:pk>/', views.MentorshipSessionDetailView.as_view(), name='mentorship-session-detail'),
    path('sessions/<int:pk>/update/', views.MentorshipSessionUpdateView.as_view(), name='mentorship-session-update'),
    path('sessions/<int:pk>/delete/', views.MentorshipSessionDeleteView.as_view(), name='mentorship-session-delete'),
    path('sessions/<int:session_id>/status/', views.MentorshipSessionStatusUpdateView.as_view(), name='mentorship-session-status'),
    path('sessions/<int:session_id>/reschedule/', views.MentorshipSessionRescheduleView.as_view(), name='mentorship-session-reschedule'),
    
    # Utility endpoints
    path('mentors/', views.available_mentors, name='available-mentors'),
    path('summary/', views.UserMentorshipSummaryView.as_view(), name='user-mentorship-summary'),
    path('stats/', views.MentorshipStatsView.as_view(), name='mentorship-stats'),
]
