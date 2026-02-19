from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
# router.register(r'posts', views.PostViewSet)
# router.register(r'comments', views.CommentViewSet)

urlpatterns = [
    path('', include(router.urls)),
    
    # Thread endpoints
    path('threads/', views.ThreadListView.as_view(), name='thread-list'),
    path('threads/create/', views.ThreadCreateView.as_view(), name='thread-create'),
    path('threads/<int:pk>/', views.ThreadDetailView.as_view(), name='thread-detail'),
    path('threads/<int:pk>/update/', views.ThreadUpdateView.as_view(), name='thread-update'),
    path('threads/<int:pk>/delete/', views.ThreadDeleteView.as_view(), name='thread-delete'),
    
    # Post endpoints
    path('posts/', views.PostListView.as_view(), name='post-list'),
    path('posts/create/', views.PostCreateView.as_view(), name='post-create'),
    path('posts/<int:pk>/', views.PostDetailView.as_view(), name='post-detail'),
    path('posts/<int:pk>/update/', views.PostUpdateView.as_view(), name='post-update'),
    path('posts/<int:pk>/delete/', views.PostDeleteView.as_view(), name='post-delete'),
    path('posts/<int:post_id>/like/', views.like_post, name='post-like'),
    path('posts/<int:post_id>/unlike/', views.unlike_post, name='post-unlike'),
    
    # Thread-specific posts
    path('threads/<int:thread_id>/posts/', views.PostListView.as_view(), name='thread-posts'),
    
    # Utility endpoints
    path('categories/', views.thread_categories, name='thread-categories'),
    path('my-threads/', views.my_threads, name='my-threads'),
    path('my-posts/', views.my_posts, name='my-posts'),
    path('recent-posts/', views.recent_posts, name='recent-posts'),
    path('summary/', views.UserForumSummaryView.as_view(), name='user-forum-summary'),
    path('stats/threads/', views.ThreadStatsView.as_view(), name='thread-stats'),
    path('stats/posts/', views.PostStatsView.as_view(), name='post-stats'),
    path('stats/', views.public_stats, name='public-stats'),
]
