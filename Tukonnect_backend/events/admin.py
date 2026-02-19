from django.contrib import admin
from django.utils.html import format_html
from django.utils import timezone
from .models import Event, RSVP


class RSVPInline(admin.TabularInline):
    """
    Inline admin for RSVPs in Event admin
    """
    model = RSVP
    extra = 0
    readonly_fields = ['created_at', 'updated_at']
    fields = ['user', 'status', 'comment', 'created_at', 'updated_at']


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    """
    Admin configuration for Event model
    """
    list_display = [
        'title', 'date', 'location', 'created_by', 'category',
        'attendees_count', 'is_active', 'created_at'
    ]
    list_filter = [
        'category', 'is_active', 'created_at', 'date', 'created_by__role'
    ]
    search_fields = [
        'title', 'description', 'location', 'created_by__username',
        'created_by__email', 'created_by__first_name', 'created_by__last_name'
    ]
    ordering = ['-date']
    readonly_fields = ['created_at', 'updated_at', 'attendees_count_display']
    
    fieldsets = (
        (None, {
            'fields': ('title', 'description', 'date', 'location', 'created_by')
        }),
        ('Event Details', {
            'fields': ('category', 'max_attendees', 'image', 'is_active')
        }),
        ('Statistics', {
            'fields': ('attendees_count_display',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    inlines = [RSVPInline]
    
    def attendees_count_display(self, obj):
        """Display attendees count with breakdown"""
        going = obj.going_count
        maybe = obj.maybe_count
        total = obj.attendees_count
        
        return format_html(
            '<strong>Total: {}</strong><br>Going: {}<br>Maybe: {}',
            total, going, maybe
        )
    attendees_count_display.short_description = 'Attendees'
    
    def get_queryset(self, request):
        """Optimize queryset with select_related"""
        return super().get_queryset(request).select_related('created_by')
    
    def save_model(self, request, obj, form, change):
        """Set created_by if not set"""
        if not change:  # Creating new event
            obj.created_by = request.user
        super().save_model(request, obj, form, change)
    
    def mark_as_inactive(self, request, queryset):
        """Admin action to mark events as inactive"""
        updated = queryset.update(is_active=False)
        self.message_user(
            request,
            f'{updated} event(s) marked as inactive.'
        )
    mark_as_inactive.short_description = "Mark selected events as inactive"
    
    def mark_as_active(self, request, queryset):
        """Admin action to mark events as active"""
        updated = queryset.update(is_active=True)
        self.message_user(
            request,
            f'{updated} event(s) marked as active.'
        )
    mark_as_active.short_description = "Mark selected events as active"
    
    actions = [mark_as_inactive, mark_as_active]
    
    # Add filters for better admin experience
    list_per_page = 25
    
    def has_add_permission(self, request):
        """Allow admins to add events"""
        return request.user.is_staff
    
    def has_change_permission(self, request, obj=None):
        """Allow admins to change events"""
        return request.user.is_staff
    
    def has_delete_permission(self, request, obj=None):
        """Allow admins to delete events"""
        return request.user.is_staff


@admin.register(RSVP)
class RSVPAdmin(admin.ModelAdmin):
    """
    Admin configuration for RSVP model
    """
    list_display = [
        'user', 'event', 'status', 'created_at', 'updated_at'
    ]
    list_filter = [
        'status', 'created_at', 'updated_at', 'user__role', 'event__category'
    ]
    search_fields = [
        'user__username', 'user__email', 'user__first_name', 'user__last_name',
        'event__title', 'comment'
    ]
    ordering = ['-created_at']
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        (None, {
            'fields': ('user', 'event', 'status', 'comment')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_queryset(self, request):
        """Optimize queryset with select_related"""
        return super().get_queryset(request).select_related('user', 'event')
    
    def mark_as_going(self, request, queryset):
        """Admin action to mark RSVPs as going"""
        updated = queryset.update(status='going')
        self.message_user(
            request,
            f'{updated} RSVP(s) marked as going.'
        )
    mark_as_going.short_description = "Mark selected RSVPs as going"
    
    def mark_as_maybe(self, request, queryset):
        """Admin action to mark RSVPs as maybe"""
        updated = queryset.update(status='maybe')
        self.message_user(
            request,
            f'{updated} RSVP(s) marked as maybe.'
        )
    mark_as_maybe.short_description = "Mark selected RSVPs as maybe"
    
    def mark_as_not_going(self, request, queryset):
        """Admin action to mark RSVPs as not going"""
        updated = queryset.update(status='not_going')
        self.message_user(
            request,
            f'{updated} RSVP(s) marked as not going.'
        )
    mark_as_not_going.short_description = "Mark selected RSVPs as not going"
    
    actions = [mark_as_going, mark_as_maybe, mark_as_not_going]
    
    # Add filters for better admin experience
    list_per_page = 25
    
    def has_add_permission(self, request):
        """Allow admins to add RSVPs"""
        return request.user.is_staff
    
    def has_change_permission(self, request, obj=None):
        """Allow admins to change RSVPs"""
        return request.user.is_staff
    
    def has_delete_permission(self, request, obj=None):
        """Allow admins to delete RSVPs"""
        return request.user.is_staff
