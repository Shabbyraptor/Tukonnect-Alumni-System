from django.contrib import admin
from django.utils.html import format_html
from .models import Thread, Post


class PostInline(admin.TabularInline):
    """
    Inline admin for posts in Thread admin
    """
    model = Post
    extra = 0
    readonly_fields = ['created_at', 'updated_at']
    fields = ['author', 'content', 'is_active', 'like_count', 'created_at']


@admin.register(Thread)
class ThreadAdmin(admin.ModelAdmin):
    """
    Admin configuration for Thread model
    """
    list_display = [
        'title', 'created_by', 'category', 'is_pinned', 'is_locked',
        'view_count', 'post_count', 'last_post_at', 'created_at'
    ]
    list_filter = [
        'category', 'is_pinned', 'is_locked', 'is_active',
        'created_at', 'last_post_at', 'created_by__role'
    ]
    search_fields = [
        'title', 'description', 'tags', 'created_by__username', 'created_by__email'
    ]
    ordering = ['-is_pinned', '-last_post_at', '-created_at']
    readonly_fields = ['created_at', 'updated_at', 'view_count', 'post_count']
    
    fieldsets = (
        (None, {
            'fields': ('title', 'description', 'created_by', 'category')
        }),
        ('Status', {
            'fields': ('is_pinned', 'is_locked', 'is_active')
        }),
        ('Statistics', {
            'fields': ('view_count', 'post_count', 'last_post_at', 'last_post_by'),
            'classes': ('collapse',)
        }),
        ('Tags', {
            'fields': ('tags',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    inlines = [PostInline]
    
    def get_queryset(self, request):
        """Optimize queryset with select_related"""
        return super().get_queryset(request).select_related('created_by', 'last_post_by')
    
    def pin_threads(self, request, queryset):
        """Admin action to pin selected threads"""
        updated = queryset.update(is_pinned=True)
        self.message_user(
            request,
            f'{updated} thread(s) pinned.'
        )
    pin_threads.short_description = "Pin selected threads"
    
    def unpin_threads(self, request, queryset):
        """Admin action to unpin selected threads"""
        updated = queryset.update(is_pinned=False)
        self.message_user(
            request,
            f'{updated} thread(s) unpinned.'
        )
    unpin_threads.short_description = "Unpin selected threads"
    
    def lock_threads(self, request, queryset):
        """Admin action to lock selected threads"""
        updated = queryset.update(is_locked=True)
        self.message_user(
            request,
            f'{updated} thread(s) locked.'
        )
    lock_threads.short_description = "Lock selected threads"
    
    def unlock_threads(self, request, queryset):
        """Admin action to unlock selected threads"""
        updated = queryset.update(is_locked=False)
        self.message_user(
            request,
            f'{updated} thread(s) unlocked.'
        )
    unlock_threads.short_description = "Unlock selected threads"
    
    actions = [pin_threads, unpin_threads, lock_threads, unlock_threads]
    
    # Add filters for better admin experience
    list_per_page = 25
    
    def has_add_permission(self, request):
        """Allow admins to add threads"""
        return request.user.is_staff
    
    def has_change_permission(self, request, obj=None):
        """Allow admins to change threads"""
        return request.user.is_staff
    
    def has_delete_permission(self, request, obj=None):
        """Allow admins to delete threads"""
        return request.user.is_staff


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    """
    Admin configuration for Post model
    """
    list_display = [
        'author', 'thread', 'content_preview', 'is_edited', 'like_count',
        'reply_to', 'created_at', 'updated_at'
    ]
    list_filter = [
        'is_active', 'is_edited', 'created_at', 'updated_at',
        'author__role', 'thread__category'
    ]
    search_fields = [
        'content', 'author__username', 'author__email', 'thread__title'
    ]
    ordering = ['-created_at']
    readonly_fields = ['created_at', 'updated_at', 'edited_at']
    
    fieldsets = (
        (None, {
            'fields': ('thread', 'author', 'content')
        }),
        ('Status', {
            'fields': ('is_active', 'is_edited', 'edited_at')
        }),
        ('Engagement', {
            'fields': ('like_count', 'reply_to')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_queryset(self, request):
        """Optimize queryset with select_related"""
        return super().get_queryset(request).select_related('author', 'thread', 'reply_to')
    
    def content_preview(self, obj):
        """Show content preview in list view"""
        if len(obj.content) > 100:
            return obj.content[:100] + "..."
        return obj.content
    content_preview.short_description = "Content Preview"
    
    def activate_posts(self, request, queryset):
        """Admin action to activate selected posts"""
        updated = queryset.update(is_active=True)
        self.message_user(
            request,
            f'{updated} post(s) activated.'
        )
    activate_posts.short_description = "Activate selected posts"
    
    def deactivate_posts(self, request, queryset):
        """Admin action to deactivate selected posts"""
        updated = queryset.update(is_active=False)
        self.message_user(
            request,
            f'{updated} post(s) deactivated.'
        )
    deactivate_posts.short_description = "Deactivate selected posts"
    
    actions = [activate_posts, deactivate_posts]
    
    # Add filters for better admin experience
    list_per_page = 25
    
    def has_add_permission(self, request):
        """Allow admins to add posts"""
        return request.user.is_staff
    
    def has_change_permission(self, request, obj=None):
        """Allow admins to change posts"""
        return request.user.is_staff
    
    def has_delete_permission(self, request, obj=None):
        """Allow admins to delete posts"""
        return request.user.is_staff
