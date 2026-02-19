from django.contrib import admin
from django.utils.html import format_html
from .models import Notification


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    """
    Admin configuration for Notification model
    """
    list_display = [
        'title', 'user', 'type', 'is_read', 
        'created_at', 'action_url_display'
    ]
    list_filter = [
        'type', 'is_read', 'created_at', 'user__role'
    ]
    search_fields = [
        'title', 'message', 'user__username', 
        'user__email', 'user__first_name', 'user__last_name'
    ]
    ordering = ['-created_at']
    readonly_fields = ['created_at']
    
    fieldsets = (
        (None, {
            'fields': ('user', 'title', 'message', 'type')
        }),
        ('Status', {
            'fields': ('is_read',)
        }),
        ('Additional', {
            'fields': ('action_url', 'metadata'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at',),
            'classes': ('collapse',)
        }),
    )
    
    def action_url_display(self, obj):
        """Display action URL as a clickable link"""
        if obj.action_url:
            return format_html(
                '<a href="{}" target="_blank">View Link</a>',
                obj.action_url
            )
        return '-'
    action_url_display.short_description = 'Action URL'
    
    def get_queryset(self, request):
        """Optimize queryset with select_related"""
        return super().get_queryset(request).select_related('user')
    
    def mark_as_read(self, request, queryset):
        """Admin action to mark selected notifications as read"""
        updated = queryset.update(is_read=True)
        self.message_user(
            request,
            f'{updated} notification(s) marked as read.'
        )
    mark_as_read.short_description = "Mark selected notifications as read"
    
    def mark_as_unread(self, request, queryset):
        """Admin action to mark selected notifications as unread"""
        updated = queryset.update(is_read=False)
        self.message_user(
            request,
            f'{updated} notification(s) marked as unread.'
        )
    mark_as_unread.short_description = "Mark selected notifications as unread"
    
    actions = [mark_as_read, mark_as_unread]
    
    # Add filters for better admin experience
    list_per_page = 25
    
    def has_add_permission(self, request):
        """Allow admins to add notifications"""
        return request.user.is_staff
    
    def has_change_permission(self, request, obj=None):
        """Allow admins to change notifications"""
        return request.user.is_staff
    
    def has_delete_permission(self, request, obj=None):
        """Allow admins to delete notifications"""
        return request.user.is_staff
