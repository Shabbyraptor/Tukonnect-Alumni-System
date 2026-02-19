from django.contrib import admin
from django.utils.html import format_html
from .models import MentorshipRequest, MentorshipSession


# Note: MentorshipSession doesn't have a direct FK to MentorshipRequest
# so we can't use inline admin


@admin.register(MentorshipRequest)
class MentorshipRequestAdmin(admin.ModelAdmin):
    """
    Admin configuration for MentorshipRequest model
    """
    list_display = [
        'student', 'mentor', 'status', 'subject',
        'created_at', 'updated_at'
    ]
    list_filter = [
        'status', 'created_at', 'updated_at',
        'student__role', 'mentor__role'
    ]
    search_fields = [
        'student__username', 'student__email', 'student__first_name', 'student__last_name',
        'mentor__username', 'mentor__email', 'mentor__first_name', 'mentor__last_name',
        'subject', 'message'
    ]
    ordering = ['-created_at']
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        (None, {
            'fields': ('student', 'mentor', 'status', 'subject')
        }),
        ('Request Details', {
            'fields': ('message', 'expected_duration', 'goals')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    # inlines = [MentorshipSessionInline]  # Can't use inline without FK relationship
    
    def get_queryset(self, request):
        """Optimize queryset with select_related"""
        return super().get_queryset(request).select_related('student', 'mentor')
    
    def accept_requests(self, request, queryset):
        """Admin action to accept selected requests"""
        updated = queryset.filter(status='pending').update(status='accepted')
        self.message_user(
            request,
            f'{updated} request(s) accepted.'
        )
    accept_requests.short_description = "Accept selected requests"
    
    def reject_requests(self, request, queryset):
        """Admin action to reject selected requests"""
        updated = queryset.filter(status='pending').update(status='rejected')
        self.message_user(
            request,
            f'{updated} request(s) rejected.'
        )
    reject_requests.short_description = "Reject selected requests"
    
    actions = [accept_requests, reject_requests]
    
    # Add filters for better admin experience
    list_per_page = 25
    
    def has_add_permission(self, request):
        """Allow admins to add requests"""
        return request.user.is_staff
    
    def has_change_permission(self, request, obj=None):
        """Allow admins to change requests"""
        return request.user.is_staff
    
    def has_delete_permission(self, request, obj=None):
        """Allow admins to delete requests"""
        return request.user.is_staff


@admin.register(MentorshipSession)
class MentorshipSessionAdmin(admin.ModelAdmin):
    """
    Admin configuration for MentorshipSession model
    """
    list_display = [
        'topic', 'mentor', 'mentee', 'scheduled_date',
        'session_type', 'status', 'duration_minutes'
    ]
    list_filter = [
        'status', 'session_type', 'scheduled_date', 'created_at',
        'mentor__role', 'mentee__role'
    ]
    search_fields = [
        'topic', 'notes', 'feedback',
        'mentor__username', 'mentor__email', 'mentor__first_name', 'mentor__last_name',
        'mentee__username', 'mentee__email', 'mentee__first_name', 'mentee__last_name'
    ]
    ordering = ['-scheduled_date']
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        (None, {
            'fields': ('mentor', 'mentee', 'topic', 'scheduled_date')
        }),
        ('Session Details', {
            'fields': ('duration_minutes', 'session_type', 'status', 'location', 'meeting_link')
        }),
        ('Content', {
            'fields': ('notes', 'feedback')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_queryset(self, request):
        """Optimize queryset with select_related"""
        return super().get_queryset(request).select_related('mentor', 'mentee')
    
    def complete_sessions(self, request, queryset):
        """Admin action to mark sessions as completed"""
        updated = queryset.filter(status='scheduled').update(status='completed')
        self.message_user(
            request,
            f'{updated} session(s) marked as completed.'
        )
    complete_sessions.short_description = "Mark selected sessions as completed"
    
    def cancel_sessions(self, request, queryset):
        """Admin action to cancel sessions"""
        updated = queryset.filter(status='scheduled').update(status='cancelled')
        self.message_user(
            request,
            f'{updated} session(s) cancelled.'
        )
    cancel_sessions.short_description = "Cancel selected sessions"
    
    actions = [complete_sessions, cancel_sessions]
    
    # Add filters for better admin experience
    list_per_page = 25
    
    def has_add_permission(self, request):
        """Allow admins to add sessions"""
        return request.user.is_staff
    
    def has_change_permission(self, request, obj=None):
        """Allow admins to change sessions"""
        return request.user.is_staff
    
    def has_delete_permission(self, request, obj=None):
        """Allow admins to delete sessions"""
        return request.user.is_staff
