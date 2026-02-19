from django.contrib import admin
from django.utils.html import format_html
from .models import ChatRoom, Message


class MessageInline(admin.TabularInline):
    """
    Inline admin for messages in ChatRoom admin
    """
    model = Message
    extra = 0
    readonly_fields = ['timestamp']
    fields = ['sender', 'content', 'message_type', 'is_deleted', 'timestamp']


@admin.register(ChatRoom)
class ChatRoomAdmin(admin.ModelAdmin):
    """
    Admin configuration for ChatRoom model
    """
    list_display = [
        'name', 'room_type', 'created_by', 'participants_count',
        'message_count', 'last_message_at', 'is_active', 'created_at'
    ]
    list_filter = [
        'room_type', 'is_active', 'is_private', 'created_at', 'last_message_at'
    ]
    search_fields = [
        'name', 'description', 'created_by__username', 'created_by__email'
    ]
    ordering = ['-last_message_at', '-created_at']
    readonly_fields = ['created_at', 'updated_at', 'message_count', 'participants_count']
    
    fieldsets = (
        (None, {
            'fields': ('name', 'description', 'created_by', 'room_type')
        }),
        ('Settings', {
            'fields': ('is_active', 'is_private', 'max_participants')
        }),
        ('Statistics', {
            'fields': ('participants_count', 'message_count', 'last_message_at', 'last_message_by'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    inlines = [MessageInline]
    
    def get_queryset(self, request):
        """Optimize queryset with select_related"""
        return super().get_queryset(request).select_related('created_by', 'last_message_by')
    
    def participants_count(self, obj):
        """Get the number of participants"""
        return obj.get_participants_count()
    participants_count.short_description = 'Participants'
    
    def activate_rooms(self, request, queryset):
        """Admin action to activate selected rooms"""
        updated = queryset.update(is_active=True)
        self.message_user(
            request,
            f'{updated} room(s) activated.'
        )
    activate_rooms.short_description = "Activate selected rooms"
    
    def deactivate_rooms(self, request, queryset):
        """Admin action to deactivate selected rooms"""
        updated = queryset.update(is_active=False)
        self.message_user(
            request,
            f'{updated} room(s) deactivated.'
        )
    deactivate_rooms.short_description = "Deactivate selected rooms"
    
    actions = [activate_rooms, deactivate_rooms]
    
    # Add filters for better admin experience
    list_per_page = 25
    
    def has_add_permission(self, request):
        """Allow admins to add rooms"""
        return request.user.is_staff
    
    def has_change_permission(self, request, obj=None):
        """Allow admins to change rooms"""
        return request.user.is_staff
    
    def has_delete_permission(self, request, obj=None):
        """Allow admins to delete rooms"""
        return request.user.is_staff


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    """
    Admin configuration for Message model
    """
    list_display = [
        'sender', 'chatroom', 'content_preview', 'message_type',
        'is_edited', 'is_deleted', 'timestamp'
    ]
    list_filter = [
        'message_type', 'is_edited', 'is_deleted', 'timestamp',
        'sender__role', 'chatroom__room_type'
    ]
    search_fields = [
        'content', 'sender__username', 'sender__email', 'chatroom__name'
    ]
    ordering = ['-timestamp']
    readonly_fields = ['timestamp', 'edited_at', 'deleted_at']
    
    fieldsets = (
        (None, {
            'fields': ('chatroom', 'sender', 'content', 'message_type')
        }),
        ('Status', {
            'fields': ('is_edited', 'edited_at', 'is_deleted', 'deleted_at')
        }),
        ('Reply', {
            'fields': ('reply_to',),
            'classes': ('collapse',)
        }),
        ('Attachment', {
            'fields': ('attachment',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('timestamp',),
            'classes': ('collapse',)
        }),
    )
    
    def get_queryset(self, request):
        """Optimize queryset with select_related"""
        return super().get_queryset(request).select_related('sender', 'chatroom', 'reply_to')
    
    def content_preview(self, obj):
        """Show content preview in list view"""
        if len(obj.content) > 100:
            return obj.content[:100] + "..."
        return obj.content
    content_preview.short_description = "Content Preview"
    
    def restore_messages(self, request, queryset):
        """Admin action to restore deleted messages"""
        updated = queryset.filter(is_deleted=True).update(is_deleted=False, deleted_at=None)
        self.message_user(
            request,
            f'{updated} message(s) restored.'
        )
    restore_messages.short_description = "Restore selected messages"
    
    def soft_delete_messages(self, request, queryset):
        """Admin action to soft delete messages"""
        from django.utils import timezone
        updated = queryset.filter(is_deleted=False).update(is_deleted=True, deleted_at=timezone.now())
        self.message_user(
            request,
            f'{updated} message(s) deleted.'
        )
    soft_delete_messages.short_description = "Delete selected messages"
    
    actions = [restore_messages, soft_delete_messages]
    
    # Add filters for better admin experience
    list_per_page = 25
    
    def has_add_permission(self, request):
        """Allow admins to add messages"""
        return request.user.is_staff
    
    def has_change_permission(self, request, obj=None):
        """Allow admins to change messages"""
        return request.user.is_staff
    
    def has_delete_permission(self, request, obj=None):
        """Allow admins to delete messages"""
        return request.user.is_staff
