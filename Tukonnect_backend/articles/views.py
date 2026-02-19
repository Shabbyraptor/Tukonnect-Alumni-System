from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination
from django.db.models import Q, Count
from django.shortcuts import get_object_or_404
from django.core.exceptions import PermissionDenied
from .models import Article, ArticleLike, ArticleBookmark, ArticleComment, ArticleCommentLike
from .serializers import (
    ArticleSerializer, ArticleListSerializer, ArticleCreateUpdateSerializer,
    ArticleLikeSerializer, ArticleBookmarkSerializer, ArticleCommentSerializer,
    ArticleCommentCreateSerializer, ArticleCommentLikeSerializer
)


class ArticlePagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 50


class ArticleListCreateView(generics.ListCreateAPIView):
    """List all published articles or create a new article"""
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    pagination_class = ArticlePagination
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return ArticleCreateUpdateSerializer
        return ArticleListSerializer
    
    def get_queryset(self):
        queryset = Article.objects.filter(is_published=True).select_related('author').prefetch_related('likes', 'bookmarks')
        
        # Filter by category
        category = self.request.query_params.get('category')
        if category:
            queryset = queryset.filter(category=category)
        
        # Filter by author
        author = self.request.query_params.get('author')
        if author:
            queryset = queryset.filter(author_id=author)
        
        # Filter by tags
        tags = self.request.query_params.getlist('tags')
        if tags:
            queryset = queryset.filter(tags__overlap=tags)
        
        # Search
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(content__icontains=search) |
                Q(excerpt__icontains=search) |
                Q(tags__icontains=search)
            )
        
        # Order by featured first, then by published date
        return queryset.order_by('-is_featured', '-published_at')
    
    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class ArticleDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Retrieve, update or delete an article"""
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    serializer_class = ArticleSerializer
    
    def get_queryset(self):
        return Article.objects.filter(is_published=True).select_related('author').prefetch_related(
            'likes', 'bookmarks', 'comments__author', 'comments__likes'
        )
    
    def get_object(self):
        obj = super().get_object()
        # Increment view count
        obj.view_count += 1
        obj.save(update_fields=['view_count'])
        return obj
    
    def perform_update(self, serializer):
        # Only allow author or admin to update
        if serializer.instance.author != self.request.user and not self.request.user.is_staff:
            raise PermissionDenied("You can only edit your own articles.")
        serializer.save()
    
    def perform_destroy(self, instance):
        # Only allow author or admin to delete
        if instance.author != self.request.user and not self.request.user.is_staff:
            raise PermissionDenied("You can only delete your own articles.")
        instance.delete()


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def toggle_article_like(request, article_id):
    """Toggle like/unlike for an article"""
    article = get_object_or_404(Article, id=article_id, is_published=True)
    
    serializer = ArticleLikeSerializer(
        data=request.data,
        context={'article': article, 'request': request}
    )
    
    if serializer.is_valid():
        serializer.save()
        return Response({
            'is_liked': serializer.instance.is_liked,
            'like_count': article.like_count
        })
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def toggle_article_bookmark(request, article_id):
    """Toggle bookmark for an article"""
    article = get_object_or_404(Article, id=article_id, is_published=True)
    
    try:
        bookmark = ArticleBookmark.objects.get(article=article, user=request.user)
        bookmark.delete()
        is_bookmarked = False
    except ArticleBookmark.DoesNotExist:
        ArticleBookmark.objects.create(article=article, user=request.user)
        is_bookmarked = True
    
    return Response({'is_bookmarked': is_bookmarked})


@api_view(['GET', 'POST'])
@permission_classes([permissions.IsAuthenticatedOrReadOnly])
def article_comments(request, article_id):
    """Get comments for an article or create a new comment"""
    article = get_object_or_404(Article, id=article_id, is_published=True)
    
    if request.method == 'GET':
        comments = ArticleComment.objects.filter(
            article=article, 
            is_active=True, 
            parent__isnull=True
        ).select_related('author').prefetch_related('likes').order_by('-created_at')
        
        serializer = ArticleCommentSerializer(comments, many=True, context={'request': request})
        return Response(serializer.data)
    
    elif request.method == 'POST':
        serializer = ArticleCommentCreateSerializer(
            data=request.data,
            context={'article': article, 'request': request}
        )
        
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def toggle_comment_like(request, comment_id):
    """Toggle like/unlike for a comment"""
    comment = get_object_or_404(ArticleComment, id=comment_id, is_active=True)
    
    serializer = ArticleCommentLikeSerializer(
        data=request.data,
        context={'comment': comment, 'request': request}
    )
    
    if serializer.is_valid():
        serializer.save()
        return Response({
            'is_liked': serializer.instance.is_liked,
            'like_count': comment.like_count
        })
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def featured_articles(request):
    """Get featured articles for homepage"""
    articles = Article.objects.filter(
        is_published=True, 
        is_featured=True
    ).select_related('author').prefetch_related('likes', 'bookmarks').order_by('-published_at')[:5]
    
    serializer = ArticleListSerializer(articles, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def trending_articles(request):
    """Get trending articles based on views and likes"""
    articles = Article.objects.filter(
        is_published=True
    ).select_related('author').prefetch_related('likes', 'bookmarks').annotate(
        total_engagement=Count('likes', filter=Q(likes__is_liked=True)) + Count('comments', filter=Q(comments__is_active=True))
    ).order_by('-total_engagement', '-view_count', '-published_at')[:10]
    
    serializer = ArticleListSerializer(articles, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_bookmarked_articles(request):
    """Get articles bookmarked by the current user"""
    bookmarks = ArticleBookmark.objects.filter(
        user=request.user
    ).select_related('article__author').prefetch_related('article__likes', 'article__bookmarks').order_by('-created_at')
    
    articles = [bookmark.article for bookmark in bookmarks]
    serializer = ArticleListSerializer(articles, many=True, context={'request': request})
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_articles(request):
    """Get articles created by the current user"""
    articles = Article.objects.filter(
        author=request.user
    ).select_related('author').prefetch_related('likes', 'bookmarks').order_by('-created_at')
    
    serializer = ArticleListSerializer(articles, many=True, context={'request': request})
    return Response(serializer.data)