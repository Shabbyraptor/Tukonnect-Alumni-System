from django.urls import path
from . import views

urlpatterns = [
    # Article CRUD
    path('', views.ArticleListCreateView.as_view(), name='article-list-create'),
    path('<int:pk>/', views.ArticleDetailView.as_view(), name='article-detail'),
    
    # Article interactions
    path('<int:article_id>/like/', views.toggle_article_like, name='article-like'),
    path('<int:article_id>/bookmark/', views.toggle_article_bookmark, name='article-bookmark'),
    
    # Comments
    path('<int:article_id>/comments/', views.article_comments, name='article-comments'),
    path('comments/<int:comment_id>/like/', views.toggle_comment_like, name='comment-like'),
    
    # Special endpoints
    path('featured/', views.featured_articles, name='featured-articles'),
    path('trending/', views.trending_articles, name='trending-articles'),
    path('bookmarked/', views.user_bookmarked_articles, name='user-bookmarked-articles'),
    path('my-articles/', views.user_articles, name='user-articles'),
]
