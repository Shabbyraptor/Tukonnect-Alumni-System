from django.db import models
from django.conf import settings


class Notification(models.Model):
    """
    Notification model for user notifications
    """
    TYPE_CHOICES = [
        ('job', 'Job'),
        ('event', 'Event'),
        ('mentorship', 'Mentorship'),
        ('system', 'System'),
        ('forum', 'Forum'),
        ('chat', 'Chat'),
    ]
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications',
        help_text='User who will receive this notification'
    )
    
    title = models.CharField(
        max_length=200,
        help_text='Notification title'
    )
    
    message = models.TextField(
        help_text='Notification message content'
    )
    
    type = models.CharField(
        max_length=20,
        choices=TYPE_CHOICES,
        default='system',
        help_text='Type of notification'
    )
    
    is_read = models.BooleanField(
        default=False,
        help_text='Whether the notification has been read'
    )
    
    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text='When the notification was created'
    )
    
    # Optional fields for additional functionality
    action_url = models.URLField(
        blank=True,
        null=True,
        help_text='Optional URL for action when notification is clicked'
    )
    
    metadata = models.JSONField(
        default=dict,
        blank=True,
        help_text='Additional metadata for the notification'
    )
    
    class Meta:
        db_table = 'notifications_notification'
        verbose_name = 'Notification'
        verbose_name_plural = 'Notifications'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'is_read']),
            models.Index(fields=['user', 'created_at']),
            models.Index(fields=['type', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.title} - {self.user.username}"
    
    def mark_as_read(self):
        """Mark notification as read"""
        self.is_read = True
        self.save(update_fields=['is_read'])
    
    @classmethod
    def create_notification(cls, user, title, message, notification_type='system', action_url=None, metadata=None):
        """
        Helper method to create a notification
        """
        return cls.objects.create(
            user=user,
            title=title,
            message=message,
            type=notification_type,
            action_url=action_url,
            metadata=metadata or {}
        )
    
    @classmethod
    def get_unread_count(cls, user):
        """
        Get count of unread notifications for a user
        """
        return cls.objects.filter(user=user, is_read=False).count()
    
    @classmethod
    def mark_all_as_read(cls, user):
        """
        Mark all notifications as read for a user
        """
        return cls.objects.filter(user=user, is_read=False).update(is_read=True)
