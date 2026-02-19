from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """
    Custom User admin configuration
    """
    list_display = [
        'username', 'email', 'first_name', 'last_name', 
        'role', 'faculty', 'is_active', 'date_joined'
    ]
    list_filter = [
        'role', 'faculty', 'is_active', 'is_staff', 
        'is_superuser', 'date_joined'
    ]
    search_fields = [
        'username', 'email', 'first_name', 'last_name', 
        'faculty', 'industry', 'location'
    ]
    ordering = ['-date_joined']
    
    fieldsets = (
        (None, {'fields': ('username', 'password')}),
        ('Personal info', {
            'fields': (
                'first_name', 'last_name', 'email', 'role',
                'graduation_year', 'faculty', 'industry', 
                'location', 'bio', 'profile_picture'
            )
        }),
        ('Permissions', {
            'fields': (
                'is_active', 'is_staff', 'is_superuser',
                'groups', 'user_permissions'
            ),
        }),
        ('Important dates', {'fields': ('last_login', 'date_joined')}),
    )
    
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': (
                'username', 'email', 'first_name', 'last_name',
                'password1', 'password2', 'role'
            ),
        }),
    )
    
    readonly_fields = ['date_joined', 'last_login']
