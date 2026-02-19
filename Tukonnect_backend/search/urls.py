from django.urls import path
from . import views

urlpatterns = [
    # Main search endpoints
    path('', views.search_all, name='search-all'),
    path('users/', views.search_users, name='search-users'),
    path('jobs/', views.search_jobs, name='search-jobs'),
    path('events/', views.search_events, name='search-events'),
    path('forum/', views.search_forum, name='search-forum'),
    path('topics/', views.search_topics, name='search-topics'),
    
    # Utility endpoints
    path('suggestions/', views.search_suggestions, name='search-suggestions'),
    path('history/', views.search_history, name='search-history'),
    path('save-history/', views.save_search_history, name='save-search-history'),
]
