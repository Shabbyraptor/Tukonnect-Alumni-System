from django.db import models
from django.conf import settings
from django.utils import timezone


class Thread(models.Model):
    """
    Model for forum threads/discussions
    """
    CATEGORY_CHOICES = [
        ('general', 'General Discussion'),
        ('academic', 'Academic'),
        ('career', 'Career'),
        ('alumni', 'Alumni'),
        ('events', 'Events'),
        ('jobs', 'Jobs'),
        ('mentorship', 'Mentorship'),
        ('technical', 'Technical'),
        ('off_topic', 'Off Topic'),
    ]
    
    title = models.CharField(
        max_length=200,
        help_text='Thread title'
    )
    
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='created_threads',
        help_text='User who created the thread'
    )
    
    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text='When the thread was created'
    )
    
    updated_at = models.DateTimeField(
        auto_now=True,
        help_text='When the thread was last updated'
    )
    
    # Additional fields for enhanced functionality
    description = models.TextField(
        blank=True,
        help_text='Thread description or initial post content'
    )
    
    category = models.CharField(
        max_length=20,
        choices=CATEGORY_CHOICES,
        default='general',
        help_text='Thread category'
    )
    
    is_pinned = models.BooleanField(
        default=False,
        help_text='Whether the thread is pinned to the top'
    )
    
    is_locked = models.BooleanField(
        default=False,
        help_text='Whether the thread is locked for new posts'
    )
    
    is_active = models.BooleanField(
        default=True,
        help_text='Whether the thread is active'
    )
    
    view_count = models.PositiveIntegerField(
        default=0,
        help_text='Number of times the thread has been viewed'
    )
    
    post_count = models.PositiveIntegerField(
        default=0,
        help_text='Number of posts in the thread'
    )
    
    last_post_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text='When the last post was made'
    )
    
    last_post_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='last_posted_threads',
        help_text='User who made the last post'
    )
    
    tags = models.CharField(
        max_length=500,
        blank=True,
        help_text='Comma-separated tags for the thread'
    )
    
    class Meta:
        db_table = 'forum_thread'
        verbose_name = 'Thread'
        verbose_name_plural = 'Threads'
        ordering = ['-is_pinned', '-last_post_at', '-created_at']
        indexes = [
            models.Index(fields=['category', 'created_at']),
            models.Index(fields=['created_by', 'created_at']),
            models.Index(fields=['is_active', 'is_pinned', 'last_post_at']),
            models.Index(fields=['last_post_at']),
        ]
    
    def __str__(self):
        return f"{self.title} - {self.created_by.username}"
    
    def increment_view_count(self):
        """Increment the view count"""
        self.view_count += 1
        self.save(update_fields=['view_count'])
    
    def update_post_count(self):
        """Update the post count and last post info"""
        posts = self.posts.filter(is_active=True)
        self.post_count = posts.count()
        
        if posts.exists():
            last_post = posts.order_by('-created_at').first()
            self.last_post_at = last_post.created_at
            self.last_post_by = last_post.author
        else:
            self.last_post_at = None
            self.last_post_by = None
        
        self.save(update_fields=['post_count', 'last_post_at', 'last_post_by'])
    
    def get_tags_list(self):
        """Get tags as a list"""
        if self.tags:
            return [tag.strip() for tag in self.tags.split(',') if tag.strip()]
        return []
    
    def set_tags_list(self, tags_list):
        """Set tags from a list"""
        self.tags = ', '.join(tags_list)
    
    @classmethod
    def get_active_threads(cls):
        """Get all active threads"""
        return cls.objects.filter(is_active=True)
    
    @classmethod
    def get_threads_by_category(cls, category):
        """Get threads by category"""
        return cls.objects.filter(category=category, is_active=True)
    
    @classmethod
    def get_pinned_threads(cls):
        """Get pinned threads"""
        return cls.objects.filter(is_pinned=True, is_active=True)


class Post(models.Model):
    """
    Model for forum posts within threads
    """
    thread = models.ForeignKey(
        Thread,
        on_delete=models.CASCADE,
        related_name='posts',
        help_text='Thread this post belongs to'
    )
    
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='forum_posts',
        help_text='User who wrote the post'
    )
    
    content = models.TextField(
        help_text='Post content'
    )
    
    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text='When the post was created'
    )
    
    updated_at = models.DateTimeField(
        auto_now=True,
        help_text='When the post was last updated'
    )
    
    # Additional fields for enhanced functionality
    is_active = models.BooleanField(
        default=True,
        help_text='Whether the post is active'
    )
    
    is_edited = models.BooleanField(
        default=False,
        help_text='Whether the post has been edited'
    )
    
    edited_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text='When the post was last edited'
    )
    
    like_count = models.PositiveIntegerField(
        default=0,
        help_text='Number of likes on the post'
    )
    
    reply_to = models.ForeignKey(
        'self',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='replies',
        help_text='Post this is replying to (for nested replies)'
    )
    
    class Meta:
        db_table = 'forum_post'
        verbose_name = 'Post'
        verbose_name_plural = 'Posts'
        ordering = ['created_at']
        indexes = [
            models.Index(fields=['thread', 'created_at']),
            models.Index(fields=['author', 'created_at']),
            models.Index(fields=['is_active', 'created_at']),
            models.Index(fields=['reply_to', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.author.username} - {self.thread.title} ({self.created_at.strftime('%Y-%m-%d %H:%M')})"
    
    def save(self, *args, **kwargs):
        """Override save to update thread post count"""
        is_new = self.pk is None
        was_edited = self.pk is not None and self.is_edited
        
        if not is_new and not was_edited:
            self.is_edited = True
            self.edited_at = timezone.now()
        
        super().save(*args, **kwargs)
        
        if is_new:
            # Update thread post count when new post is created
            self.thread.update_post_count()
    
    def delete(self, *args, **kwargs):
        """Override delete to update thread post count"""
        thread = self.thread
        super().delete(*args, **kwargs)
        thread.update_post_count()
    
    def increment_like_count(self):
        """Increment the like count"""
        self.like_count += 1
        self.save(update_fields=['like_count'])
    
    def decrement_like_count(self):
        """Decrement the like count"""
        if self.like_count > 0:
            self.like_count -= 1
            self.save(update_fields=['like_count'])
    
    @classmethod
    def get_posts_for_thread(cls, thread):
        """Get all active posts for a thread"""
        return cls.objects.filter(thread=thread, is_active=True).select_related('author')
    
    @classmethod
    def get_posts_by_user(cls, user):
        """Get all posts by a user"""
        return cls.objects.filter(author=user, is_active=True).select_related('thread')
    
    @classmethod
    def get_recent_posts(cls, limit=10):
        """Get recent posts across all threads"""
        return cls.objects.filter(is_active=True).select_related('author', 'thread').order_by('-created_at')[:limit]
