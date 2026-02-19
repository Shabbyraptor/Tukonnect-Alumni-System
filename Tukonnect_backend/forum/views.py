from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Count, Q
from django.utils import timezone
from .models import Thread, Post
from .serializers import (
    ThreadListSerializer,
    ThreadDetailSerializer,
    ThreadCreateUpdateSerializer,
    PostListSerializer,
    PostDetailSerializer,
    PostCreateUpdateSerializer,
    ThreadStatsSerializer,
    PostStatsSerializer,
    UserForumSummarySerializer,
    ThreadSearchSerializer,
    PostSearchSerializer
)


class ThreadListView(generics.ListAPIView):
    """
    List all active threads with filtering and search
    """
    serializer_class = ThreadListSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        queryset = Thread.objects.filter(is_active=True).select_related('created_by', 'last_post_by')
        
        # Apply filters
        search = self.request.query_params.get('search', None)
        category = self.request.query_params.get('category', None)
        created_by = self.request.query_params.get('created_by', None)
        tags = self.request.query_params.get('tags', None)
        is_pinned = self.request.query_params.get('is_pinned', None)
        is_locked = self.request.query_params.get('is_locked', None)
        date_from = self.request.query_params.get('date_from', None)
        date_to = self.request.query_params.get('date_to', None)
        
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search)
            )
        
        if category:
            queryset = queryset.filter(category=category)
        
        if created_by:
            queryset = queryset.filter(created_by_id=created_by)
        
        if tags:
            tag_list = [tag.strip() for tag in tags.split(',') if tag.strip()]
            for tag in tag_list:
                queryset = queryset.filter(tags__icontains=tag)
        
        if is_pinned is not None:
            queryset = queryset.filter(is_pinned=is_pinned.lower() == 'true')
        
        if is_locked is not None:
            queryset = queryset.filter(is_locked=is_locked.lower() == 'true')
        
        if date_from:
            queryset = queryset.filter(created_at__gte=date_from)
        
        if date_to:
            queryset = queryset.filter(created_at__lte=date_to)
        
        return queryset


class ThreadDetailView(generics.RetrieveAPIView):
    """
    Retrieve a specific thread and increment view count
    """
    serializer_class = ThreadDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Thread.objects.filter(is_active=True).select_related('created_by', 'last_post_by')
    
    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.increment_view_count()
        serializer = self.get_serializer(instance)
        return Response(serializer.data)


class ThreadCreateView(generics.CreateAPIView):
    """
    Create a new thread
    """
    serializer_class = ThreadCreateUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class ThreadUpdateView(generics.UpdateAPIView):
    """
    Update a thread (thread creator or admin only)
    """
    serializer_class = ThreadCreateUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Thread.objects.all()
        return Thread.objects.filter(created_by=user)


class ThreadDeleteView(generics.DestroyAPIView):
    """
    Delete a thread (thread creator or admin only)
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Thread.objects.all()
        return Thread.objects.filter(created_by=user)


class PostListView(generics.ListAPIView):
    """
    List posts for a specific thread
    """
    serializer_class = PostListSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        thread_id = self.kwargs.get('thread_id')
        if thread_id:
            return Post.objects.filter(
                thread_id=thread_id,
                is_active=True
            ).select_related('author', 'thread', 'reply_to')
        else:
            # List all posts with filtering
            queryset = Post.objects.filter(is_active=True).select_related('author', 'thread', 'reply_to')
            
            # Apply filters
            search = self.request.query_params.get('search', None)
            thread = self.request.query_params.get('thread', None)
            author = self.request.query_params.get('author', None)
            reply_to = self.request.query_params.get('reply_to', None)
            date_from = self.request.query_params.get('date_from', None)
            date_to = self.request.query_params.get('date_to', None)
            
            if search:
                queryset = queryset.filter(content__icontains=search)
            
            if thread:
                queryset = queryset.filter(thread_id=thread)
            
            if author:
                queryset = queryset.filter(author_id=author)
            
            if reply_to:
                queryset = queryset.filter(reply_to_id=reply_to)
            
            if date_from:
                queryset = queryset.filter(created_at__gte=date_from)
            
            if date_to:
                queryset = queryset.filter(created_at__lte=date_to)
            
            return queryset.order_by('-created_at')


class PostDetailView(generics.RetrieveAPIView):
    """
    Retrieve a specific post
    """
    serializer_class = PostDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Post.objects.filter(is_active=True).select_related('author', 'thread', 'reply_to')


class PostCreateView(generics.CreateAPIView):
    """
    Create a new post
    """
    serializer_class = PostCreateUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class PostUpdateView(generics.UpdateAPIView):
    """
    Update a post (post author or admin only)
    """
    serializer_class = PostCreateUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Post.objects.all()
        return Post.objects.filter(author=user)


class PostDeleteView(generics.DestroyAPIView):
    """
    Delete a post (post author or admin only)
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Post.objects.all()
        return Post.objects.filter(author=user)


class ThreadStatsView(APIView):
    """
    Get forum statistics (admin only)
    """
    permission_classes = [permissions.IsAdminUser]
    
    def get(self, request):
        # Thread statistics
        total_threads = Thread.objects.count()
        active_threads = Thread.objects.filter(is_active=True).count()
        total_posts = Post.objects.count()
        
        # Threads by category
        threads_by_category = Thread.objects.values('category').annotate(
            count=Count('id')
        ).order_by('category')
        category_dict = {item['category']: item['count'] for item in threads_by_category}
        
        # Most active users (by thread creation)
        most_active_users = Thread.objects.values('created_by__username').annotate(
            count=Count('id')
        ).order_by('-count')[:10]
        active_users_dict = {item['created_by__username']: item['count'] for item in most_active_users}
        
        # Recent threads (last 7 days)
        recent_threads = Thread.objects.filter(
            created_at__gte=timezone.now() - timezone.timedelta(days=7)
        ).count()
        
        stats_data = {
            'total_threads': total_threads,
            'active_threads': active_threads,
            'total_posts': total_posts,
            'threads_by_category': category_dict,
            'most_active_users': active_users_dict,
            'recent_threads': recent_threads
        }
        
        serializer = ThreadStatsSerializer(stats_data)
        return Response(serializer.data)


class PostStatsView(APIView):
    """
    Get post statistics (admin only)
    """
    permission_classes = [permissions.IsAdminUser]
    
    def get(self, request):
        # Post statistics
        total_posts = Post.objects.count()
        active_posts = Post.objects.filter(is_active=True).count()
        
        # Posts by user
        posts_by_user = Post.objects.values('author__username').annotate(
            count=Count('id')
        ).order_by('-count')[:10]
        user_posts_dict = {item['author__username']: item['count'] for item in posts_by_user}
        
        # Recent posts (last 7 days)
        recent_posts = Post.objects.filter(
            created_at__gte=timezone.now() - timezone.timedelta(days=7)
        ).count()
        
        # Most liked posts
        most_liked_posts = Post.objects.filter(
            like_count__gt=0
        ).order_by('-like_count')[:10]
        liked_posts_dict = {
            f"{post.author.username} - {post.thread.title}": post.like_count 
            for post in most_liked_posts
        }
        
        stats_data = {
            'total_posts': total_posts,
            'active_posts': active_posts,
            'posts_by_user': user_posts_dict,
            'recent_posts': recent_posts,
            'most_liked_posts': liked_posts_dict
        }
        
        serializer = PostStatsSerializer(stats_data)
        return Response(serializer.data)


class UserForumSummaryView(APIView):
    """
    Get user's forum summary
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        user = request.user
        
        # User's forum activity
        threads_created = Thread.objects.filter(created_by=user).count()
        posts_made = Post.objects.filter(author=user).count()
        
        # Total likes received
        total_likes_received = Post.objects.filter(author=user).aggregate(
            total_likes=Count('like_count')
        )['total_likes'] or 0
        
        # Recent activity (last 7 days)
        recent_threads = Thread.objects.filter(
            created_by=user,
            created_at__gte=timezone.now() - timezone.timedelta(days=7)
        ).count()
        
        recent_posts = Post.objects.filter(
            author=user,
            created_at__gte=timezone.now() - timezone.timedelta(days=7)
        ).count()
        
        summary_data = {
            'threads_created': threads_created,
            'posts_made': posts_made,
            'total_likes_received': total_likes_received,
            'recent_activity': {
                'recent_threads': recent_threads,
                'recent_posts': recent_posts
            }
        }
        
        serializer = UserForumSummarySerializer(summary_data)
        return Response(serializer.data)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def thread_categories(request):
    """
    Get available thread categories
    """
    categories = [{'value': choice[0], 'label': choice[1]} for choice in Thread.CATEGORY_CHOICES]
    
    return Response({
        'categories': categories
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def my_threads(request):
    """
    Get threads created by the logged-in user
    """
    threads = Thread.objects.filter(created_by=request.user).select_related('created_by', 'last_post_by')
    serializer = ThreadListSerializer(threads, many=True)
    
    return Response({
        'threads': serializer.data,
        'count': threads.count()
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def my_posts(request):
    """
    Get posts made by the logged-in user
    """
    posts = Post.objects.filter(author=request.user).select_related('author', 'thread')
    serializer = PostListSerializer(posts, many=True)
    
    return Response({
        'posts': serializer.data,
        'count': posts.count()
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def recent_posts(request):
    """
    Get recent posts across all threads
    """
    limit = request.query_params.get('limit', 10)
    try:
        limit = int(limit)
        if limit > 50:  # Cap at 50
            limit = 50
    except ValueError:
        limit = 10
    
    posts = Post.get_recent_posts(limit)
    serializer = PostListSerializer(posts, many=True)
    
    return Response({
        'posts': serializer.data,
        'count': len(posts)
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def like_post(request, post_id):
    """
    Like a post
    """
    try:
        post = Post.objects.get(id=post_id, is_active=True)
    except Post.DoesNotExist:
        return Response({
            'error': 'Post not found'
        }, status=status.HTTP_404_NOT_FOUND)
    
    post.increment_like_count()
    
    return Response({
        'message': 'Post liked successfully',
        'like_count': post.like_count
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def unlike_post(request, post_id):
    """
    Unlike a post
    """
    try:
        post = Post.objects.get(id=post_id, is_active=True)
    except Post.DoesNotExist:
        return Response({
            'error': 'Post not found'
        }, status=status.HTTP_404_NOT_FOUND)
    
    post.decrement_like_count()
    
    return Response({
        'message': 'Post unliked successfully',
        'like_count': post.like_count
    })


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def public_stats(request):
    """
    Get public forum statistics including tag counts for trending topics
    """
    from collections import Counter
    
    # Get all active threads
    active_threads = Thread.objects.filter(is_active=True)
    
    # Count threads by category
    threads_by_category = active_threads.values('category').annotate(
        count=Count('id')
    ).order_by('-count')
    category_dict = {item['category']: item['count'] for item in threads_by_category}
    
    # Count tags from all active threads
    tag_counts = Counter()
    for thread in active_threads:
        if thread.tags:
            tags = [tag.strip() for tag in thread.tags.split(',') if tag.strip()]
            for tag in tags:
                tag_counts[tag] += 1
    
    # Get top tags
    top_tags = dict(tag_counts.most_common(20))  # Top 20 tags
    
    # Get total counts
    total_threads = active_threads.count()
    total_posts = Post.objects.filter(is_active=True).count()
    
    # Recent activity (last 7 days)
    recent_threads = active_threads.filter(
        created_at__gte=timezone.now() - timezone.timedelta(days=7)
    ).count()
    
    recent_posts = Post.objects.filter(
        is_active=True,
        created_at__gte=timezone.now() - timezone.timedelta(days=7)
    ).count()
    
    stats_data = {
        'total_threads': total_threads,
        'total_posts': total_posts,
        'recent_threads': recent_threads,
        'recent_posts': recent_posts,
        'threads_by_category': category_dict,
        'tag_counts': top_tags
    }
    
    return Response(stats_data)