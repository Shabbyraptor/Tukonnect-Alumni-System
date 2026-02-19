from rest_framework import serializers
from django.utils import timezone
from .models import Thread, Post


class ThreadListSerializer(serializers.ModelSerializer):
    """
    Serializer for thread list display
    """
    created_by_name = serializers.CharField(source='created_by.full_name', read_only=True)
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    created_by_role = serializers.CharField(source='created_by.role', read_only=True)
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    last_post_by_name = serializers.CharField(source='last_post_by.full_name', read_only=True)
    last_post_by_username = serializers.CharField(source='last_post_by.username', read_only=True)
    tags_list = serializers.SerializerMethodField()
    
    class Meta:
        model = Thread
        fields = [
            'id', 'title', 'description', 'category', 'category_display',
            'created_by', 'created_by_name', 'created_by_username', 'created_by_role',
            'is_pinned', 'is_locked', 'view_count', 'post_count',
            'last_post_at', 'last_post_by', 'last_post_by_name', 'last_post_by_username',
            'tags', 'tags_list', 'created_at', 'updated_at'
        ]
    
    def get_tags_list(self, obj):
        """Get tags as a list"""
        return obj.get_tags_list()


class ThreadDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for detailed thread view
    """
    created_by_name = serializers.CharField(source='created_by.full_name', read_only=True)
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    created_by_role = serializers.CharField(source='created_by.role', read_only=True)
    created_by_faculty = serializers.CharField(source='created_by.faculty', read_only=True)
    created_by_industry = serializers.CharField(source='created_by.industry', read_only=True)
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    last_post_by_name = serializers.CharField(source='last_post_by.full_name', read_only=True)
    last_post_by_username = serializers.CharField(source='last_post_by.username', read_only=True)
    tags_list = serializers.SerializerMethodField()
    
    class Meta:
        model = Thread
        fields = [
            'id', 'title', 'description', 'category', 'category_display',
            'created_by', 'created_by_name', 'created_by_username', 'created_by_role',
            'created_by_faculty', 'created_by_industry', 'is_pinned', 'is_locked',
            'view_count', 'post_count', 'last_post_at', 'last_post_by',
            'last_post_by_name', 'last_post_by_username', 'tags', 'tags_list',
            'created_at', 'updated_at'
        ]
    
    def get_tags_list(self, obj):
        """Get tags as a list"""
        return obj.get_tags_list()


class ThreadCreateUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating and updating threads
    """
    tags_list = serializers.ListField(
        child=serializers.CharField(max_length=50),
        required=False,
        allow_empty=True,
        help_text='List of tags for the thread'
    )
    
    class Meta:
        model = Thread
        fields = [
            'id', 'title', 'description', 'category', 'tags', 'tags_list'
        ]
    
    def validate_title(self, value):
        """Validate title is not empty"""
        if not value.strip():
            raise serializers.ValidationError("Title cannot be empty")
        return value
    
    def validate_description(self, value):
        """Validate description is not empty"""
        if not value.strip():
            raise serializers.ValidationError("Description cannot be empty")
        return value
    
    def create(self, validated_data):
        """Create thread with tags"""
        tags_list = validated_data.pop('tags_list', [])
        thread = Thread.objects.create(**validated_data)
        
        if tags_list:
            thread.set_tags_list(tags_list)
            thread.save()
        
        return thread
    
    def update(self, instance, validated_data):
        """Update thread with tags"""
        tags_list = validated_data.pop('tags_list', None)
        
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        
        if tags_list is not None:
            instance.set_tags_list(tags_list)
        
        instance.save()
        return instance


class PostListSerializer(serializers.ModelSerializer):
    """
    Serializer for post list display
    """
    author_name = serializers.CharField(source='author.full_name', read_only=True)
    author_username = serializers.CharField(source='author.username', read_only=True)
    author_role = serializers.CharField(source='author.role', read_only=True)
    thread_title = serializers.CharField(source='thread.title', read_only=True)
    reply_to_author = serializers.CharField(source='reply_to.author.username', read_only=True)
    
    class Meta:
        model = Post
        fields = [
            'id', 'thread', 'thread_title', 'author', 'author_name', 'author_username', 'author_role',
            'content', 'is_edited', 'edited_at', 'like_count', 'reply_to', 'reply_to_author',
            'created_at', 'updated_at'
        ]


class PostDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for detailed post view
    """
    author_name = serializers.CharField(source='author.full_name', read_only=True)
    author_username = serializers.CharField(source='author.username', read_only=True)
    author_role = serializers.CharField(source='author.role', read_only=True)
    author_faculty = serializers.CharField(source='author.faculty', read_only=True)
    author_industry = serializers.CharField(source='author.industry', read_only=True)
    thread_title = serializers.CharField(source='thread.title', read_only=True)
    thread_category = serializers.CharField(source='thread.category', read_only=True)
    reply_to_author = serializers.CharField(source='reply_to.author.username', read_only=True)
    replies_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Post
        fields = [
            'id', 'thread', 'thread_title', 'thread_category', 'author', 'author_name',
            'author_username', 'author_role', 'author_faculty', 'author_industry',
            'content', 'is_edited', 'edited_at', 'like_count', 'reply_to', 'reply_to_author',
            'replies_count', 'created_at', 'updated_at'
        ]
    
    def get_replies_count(self, obj):
        """Get count of replies to this post"""
        return obj.replies.filter(is_active=True).count()


class PostCreateUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating and updating posts
    """
    class Meta:
        model = Post
        fields = ['thread', 'content', 'reply_to']
    
    def validate_content(self, value):
        """Validate content is not empty"""
        if not value.strip():
            raise serializers.ValidationError("Content cannot be empty")
        return value
    
    def validate_thread(self, value):
        """Validate thread is not locked"""
        if value.is_locked:
            raise serializers.ValidationError("Cannot post to a locked thread")
        return value
    
    def validate_reply_to(self, value):
        """Validate reply_to post belongs to the same thread"""
        if value and value.thread != self.initial_data.get('thread'):
            raise serializers.ValidationError("Reply must be to a post in the same thread")
        return value


class ThreadStatsSerializer(serializers.Serializer):
    """
    Serializer for thread statistics
    """
    total_threads = serializers.IntegerField()
    active_threads = serializers.IntegerField()
    total_posts = serializers.IntegerField()
    threads_by_category = serializers.DictField()
    most_active_users = serializers.DictField()
    recent_threads = serializers.IntegerField()


class PostStatsSerializer(serializers.Serializer):
    """
    Serializer for post statistics
    """
    total_posts = serializers.IntegerField()
    active_posts = serializers.IntegerField()
    posts_by_user = serializers.DictField()
    recent_posts = serializers.IntegerField()
    most_liked_posts = serializers.DictField()


class UserForumSummarySerializer(serializers.Serializer):
    """
    Serializer for user's forum summary
    """
    threads_created = serializers.IntegerField()
    posts_made = serializers.IntegerField()
    total_likes_received = serializers.IntegerField()
    recent_activity = serializers.DictField()


class ThreadSearchSerializer(serializers.Serializer):
    """
    Serializer for thread search parameters
    """
    search = serializers.CharField(required=False, help_text='Search in title and description')
    category = serializers.CharField(required=False, help_text='Filter by category')
    created_by = serializers.IntegerField(required=False, help_text='Filter by creator')
    tags = serializers.CharField(required=False, help_text='Filter by tags (comma-separated)')
    is_pinned = serializers.BooleanField(required=False, help_text='Filter by pinned status')
    is_locked = serializers.BooleanField(required=False, help_text='Filter by locked status')
    date_from = serializers.DateTimeField(required=False, help_text='Filter by date from')
    date_to = serializers.DateTimeField(required=False, help_text='Filter by date to')


class PostSearchSerializer(serializers.Serializer):
    """
    Serializer for post search parameters
    """
    search = serializers.CharField(required=False, help_text='Search in content')
    thread = serializers.IntegerField(required=False, help_text='Filter by thread')
    author = serializers.IntegerField(required=False, help_text='Filter by author')
    reply_to = serializers.IntegerField(required=False, help_text='Filter by reply to post')
    date_from = serializers.DateTimeField(required=False, help_text='Filter by date from')
    date_to = serializers.DateTimeField(required=False, help_text='Filter by date to')
