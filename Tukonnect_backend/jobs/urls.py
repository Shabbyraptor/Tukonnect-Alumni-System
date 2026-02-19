from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
# router.register(r'jobs', views.JobViewSet)

urlpatterns = [
    path('', include(router.urls)),
    
    # Job endpoints
    path('', views.JobListView.as_view(), name='job-list'),
    path('create/', views.JobCreateView.as_view(), name='job-create'),
    path('<int:pk>/', views.JobDetailView.as_view(), name='job-detail'),
    path('<int:pk>/update/', views.JobUpdateView.as_view(), name='job-update'),
    path('<int:pk>/delete/', views.JobDeleteView.as_view(), name='job-delete'),
    path('<int:job_id>/applications/', views.JobApplicationsView.as_view(), name='job-applications'),
    
    # Application endpoints
    path('applications/', views.ApplicationListView.as_view(), name='application-list'),
    path('applications/create/', views.ApplicationCreateView.as_view(), name='application-create'),
    path('applications/<int:pk>/', views.ApplicationDetailView.as_view(), name='application-detail'),
    path('applications/<int:pk>/update/', views.ApplicationUpdateView.as_view(), name='application-update'),
    path('applications/<int:pk>/delete/', views.ApplicationDeleteView.as_view(), name='application-delete'),
    
    # Utility endpoints
    path('my-jobs/', views.my_posted_jobs, name='my-posted-jobs'),
    path('my-applications/', views.my_applications, name='my-applications'),
    path('categories/', views.job_categories, name='job-categories'),
    path('summary/', views.UserJobSummaryView.as_view(), name='user-job-summary'),
    path('stats/', views.JobStatsView.as_view(), name='job-stats'),
]
