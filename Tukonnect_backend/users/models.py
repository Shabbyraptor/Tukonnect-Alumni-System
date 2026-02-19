from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """
    Custom User model extending AbstractUser with additional fields
    """
    ROLE_CHOICES = [
        ('student', 'Student'),
        ('alumni', 'Alumni'),
        ('admin', 'Admin'),
    ]
    
    role = models.CharField(
        max_length=10,
        choices=ROLE_CHOICES,
        default='student',
        help_text='User role in the platform'
    )
    
    graduation_year = models.IntegerField(
        null=True,
        blank=True,
        help_text='Year of graduation (for students and alumni)'
    )
    
    faculty = models.CharField(
        max_length=100,
        blank=True,
        help_text='Faculty or department'
    )
    
    industry = models.CharField(
        max_length=100,
        blank=True,
        help_text='Industry or field of work'
    )
    
    location = models.CharField(
        max_length=100,
        blank=True,
        help_text='Current location'
    )
    
    bio = models.TextField(
        blank=True,
        help_text='User biography or description'
    )
    
    profile_picture = models.ImageField(
        upload_to='profile_pictures/',
        null=True,
        blank=True,
        help_text='User profile picture'
    )
    
    # Password reset fields
    reset_token = models.CharField(
        max_length=32,
        null=True,
        blank=True,
        help_text='Password reset token'
    )
    
    reset_token_expires = models.DateTimeField(
        null=True,
        blank=True,
        help_text='Password reset token expiration time'
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'users_user'
        verbose_name = 'User'
        verbose_name_plural = 'Users'
    
    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"
    
    @property
    def full_name(self):
        """Return the user's full name"""
        return f"{self.first_name} {self.last_name}".strip()
    
    def is_student(self):
        """Check if user is a student"""
        return self.role == 'student'
    
    def is_alumni(self):
        """Check if user is an alumni"""
        return self.role == 'alumni'
    
    def is_admin(self):
        """Check if user is an admin"""
        return self.role == 'admin' or self.is_superuser
