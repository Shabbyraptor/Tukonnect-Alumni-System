from django.contrib import admin
from django.utils.html import format_html
from .models import Job, Application


class ApplicationInline(admin.TabularInline):
    """
    Inline admin for applications in Job admin
    """
    model = Application
    extra = 0
    readonly_fields = ['created_at', 'updated_at']
    fields = ['applicant', 'status', 'resume', 'created_at']


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    """
    Admin configuration for Job model
    """
    list_display = [
        'title', 'company', 'location', 'posted_by', 'employment_type',
        'experience_level', 'deadline', 'is_active', 'application_count', 'created_at'
    ]
    list_filter = [
        'employment_type', 'experience_level', 'is_active', 'is_remote',
        'created_at', 'deadline', 'posted_by__role'
    ]
    search_fields = [
        'title', 'description', 'company', 'location', 'requirements',
        'posted_by__username', 'posted_by__email'
    ]
    ordering = ['-created_at']
    readonly_fields = ['created_at', 'updated_at', 'application_count']
    
    fieldsets = (
        (None, {
            'fields': ('title', 'description', 'company', 'location', 'posted_by')
        }),
        ('Job Details', {
            'fields': ('employment_type', 'experience_level', 'salary_min', 'salary_max', 'is_remote')
        }),
        ('Requirements & Benefits', {
            'fields': ('requirements', 'benefits'),
            'classes': ('collapse',)
        }),
        ('Status', {
            'fields': ('deadline', 'is_active', 'application_count')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    inlines = [ApplicationInline]
    
    def get_queryset(self, request):
        """Optimize queryset with select_related"""
        return super().get_queryset(request).select_related('posted_by')
    
    def activate_jobs(self, request, queryset):
        """Admin action to activate selected jobs"""
        updated = queryset.update(is_active=True)
        self.message_user(
            request,
            f'{updated} job(s) activated.'
        )
    activate_jobs.short_description = "Activate selected jobs"
    
    def deactivate_jobs(self, request, queryset):
        """Admin action to deactivate selected jobs"""
        updated = queryset.update(is_active=False)
        self.message_user(
            request,
            f'{updated} job(s) deactivated.'
        )
    deactivate_jobs.short_description = "Deactivate selected jobs"
    
    actions = [activate_jobs, deactivate_jobs]
    
    # Add filters for better admin experience
    list_per_page = 25
    
    def has_add_permission(self, request):
        """Allow admins to add jobs"""
        return request.user.is_staff
    
    def has_change_permission(self, request, obj=None):
        """Allow admins to change jobs"""
        return request.user.is_staff
    
    def has_delete_permission(self, request, obj=None):
        """Allow admins to delete jobs"""
        return request.user.is_staff


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    """
    Admin configuration for Application model
    """
    list_display = [
        'applicant', 'job', 'status', 'expected_salary',
        'availability_date', 'created_at', 'updated_at'
    ]
    list_filter = [
        'status', 'created_at', 'updated_at', 'availability_date',
        'applicant__role', 'job__employment_type', 'job__experience_level'
    ]
    search_fields = [
        'applicant__username', 'applicant__email', 'applicant__first_name', 'applicant__last_name',
        'job__title', 'job__company', 'cover_letter', 'notes'
    ]
    ordering = ['-created_at']
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        (None, {
            'fields': ('job', 'applicant', 'status')
        }),
        ('Application Details', {
            'fields': ('resume', 'cover_letter', 'expected_salary', 'availability_date', 'notes')
        }),
        ('Interview', {
            'fields': ('interview_date', 'interview_notes'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_queryset(self, request):
        """Optimize queryset with select_related"""
        return super().get_queryset(request).select_related('job', 'applicant')
    
    def shortlist_applications(self, request, queryset):
        """Admin action to shortlist selected applications"""
        updated = queryset.update(status='shortlisted')
        self.message_user(
            request,
            f'{updated} application(s) shortlisted.'
        )
    shortlist_applications.short_description = "Shortlist selected applications"
    
    def reject_applications(self, request, queryset):
        """Admin action to reject selected applications"""
        updated = queryset.update(status='rejected')
        self.message_user(
            request,
            f'{updated} application(s) rejected.'
        )
    reject_applications.short_description = "Reject selected applications"
    
    def hire_applications(self, request, queryset):
        """Admin action to hire selected applications"""
        updated = queryset.update(status='hired')
        self.message_user(
            request,
            f'{updated} application(s) marked as hired.'
        )
    hire_applications.short_description = "Mark selected applications as hired"
    
    actions = [shortlist_applications, reject_applications, hire_applications]
    
    # Add filters for better admin experience
    list_per_page = 25
    
    def has_add_permission(self, request):
        """Allow admins to add applications"""
        return request.user.is_staff
    
    def has_change_permission(self, request, obj=None):
        """Allow admins to change applications"""
        return request.user.is_staff
    
    def has_delete_permission(self, request, obj=None):
        """Allow admins to delete applications"""
        return request.user.is_staff
