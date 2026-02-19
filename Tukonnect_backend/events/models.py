from django.db import models
from django.conf import settings
from django.utils import timezone


class Event(models.Model):
    """
    Event model for managing events
    """
    title = models.CharField(
        max_length=200,
        help_text='Event title'
    )
    
    description = models.TextField(
        help_text='Event description'
    )
    
    date = models.DateTimeField(
        help_text='Event date and time'
    )
    
    location = models.CharField(
        max_length=200,
        help_text='Event location'
    )
    
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='created_events',
        help_text='User who created the event'
    )
    
    # Additional fields for enhanced functionality
    max_attendees = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text='Maximum number of attendees (optional)'
    )
    
    is_active = models.BooleanField(
        default=True,
        help_text='Whether the event is active'
    )
    
    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text='When the event was created'
    )
    
    updated_at = models.DateTimeField(
        auto_now=True,
        help_text='When the event was last updated'
    )
    
    # Event image
    image = models.ImageField(
        upload_to='event_images/',
        null=True,
        blank=True,
        help_text='Event image'
    )
    
    # Event category
    category = models.CharField(
        max_length=50,
        choices=[
            ('workshop', 'Workshop'),
            ('seminar', 'Seminar'),
            ('networking', 'Networking'),
            ('conference', 'Conference'),
            ('social', 'Social'),
            ('career', 'Career'),
            ('academic', 'Academic'),
            ('other', 'Other'),
        ],
        default='other',
        help_text='Event category'
    )
    
    class Meta:
        db_table = 'events_event'
        verbose_name = 'Event'
        verbose_name_plural = 'Events'
        ordering = ['-date']
        indexes = [
            models.Index(fields=['date']),
            models.Index(fields=['created_by', 'date']),
            models.Index(fields=['is_active', 'date']),
            models.Index(fields=['category', 'date']),
        ]
    
    def __str__(self):
        return f"{self.title} - {self.date.strftime('%Y-%m-%d %H:%M')}"
    
    @property
    def is_past(self):
        """Check if event is in the past"""
        return self.date < timezone.now()
    
    @property
    def is_upcoming(self):
        """Check if event is upcoming"""
        return self.date > timezone.now()
    
    @property
    def attendees_count(self):
        """Get count of attendees (going + maybe)"""
        return self.rsvps.filter(status__in=['going', 'maybe']).count()
    
    @property
    def going_count(self):
        """Get count of people going"""
        return self.rsvps.filter(status='going').count()
    
    @property
    def maybe_count(self):
        """Get count of people maybe going"""
        return self.rsvps.filter(status='maybe').count()
    
    @property
    def not_going_count(self):
        """Get count of people not going"""
        return self.rsvps.filter(status='not_going').count()
    
    def get_attendees(self):
        """Get list of attendees"""
        return self.rsvps.filter(status__in=['going', 'maybe']).select_related('user')
    
    def get_going_attendees(self):
        """Get list of people going"""
        return self.rsvps.filter(status='going').select_related('user')
    
    def get_maybe_attendees(self):
        """Get list of people maybe going"""
        return self.rsvps.filter(status='maybe').select_related('user')
    
    def is_full(self):
        """Check if event is at capacity"""
        if self.max_attendees is None:
            return False
        return self.attendees_count >= self.max_attendees
    
    def can_rsvp(self, user):
        """Check if user can RSVP to this event"""
        if self.is_past:
            return False
        if not self.is_active:
            return False
        if self.is_full() and not self.rsvps.filter(user=user, status__in=['going', 'maybe']).exists():
            return False
        return True


class RSVP(models.Model):
    """
    RSVP model for event attendance
    """
    STATUS_CHOICES = [
        ('going', 'Going'),
        ('maybe', 'Maybe'),
        ('not_going', 'Not Going'),
    ]
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='rsvps',
        help_text='User who RSVPed'
    )
    
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name='rsvps',
        help_text='Event being RSVPed to'
    )
    
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        help_text='RSVP status'
    )
    
    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text='When the RSVP was created'
    )
    
    updated_at = models.DateTimeField(
        auto_now=True,
        help_text='When the RSVP was last updated'
    )
    
    # Optional comment
    comment = models.TextField(
        blank=True,
        help_text='Optional comment about attendance'
    )
    
    class Meta:
        db_table = 'events_rsvp'
        verbose_name = 'RSVP'
        verbose_name_plural = 'RSVPs'
        unique_together = ['user', 'event']
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['event', 'status']),
            models.Index(fields=['user', 'status']),
            models.Index(fields=['event', 'user']),
        ]
    
    def __str__(self):
        return f"{self.user.username} - {self.event.title} ({self.get_status_display()})"
    
    def save(self, *args, **kwargs):
        """Override save to handle capacity limits"""
        if self.status in ['going', 'maybe']:
            # Check if event is at capacity
            if self.event.is_full() and not self.pk:
                # If this is a new RSVP and event is full, don't allow
                if not self.event.rsvps.filter(user=self.user, status__in=['going', 'maybe']).exists():
                    raise ValueError("Event is at capacity")
        
        super().save(*args, **kwargs)
    
    @classmethod
    def get_user_rsvp(cls, user, event):
        """Get user's RSVP for a specific event"""
        try:
            return cls.objects.get(user=user, event=event)
        except cls.DoesNotExist:
            return None
    
    @classmethod
    def create_or_update_rsvp(cls, user, event, status, comment=''):
        """Create or update RSVP for user and event"""
        rsvp, created = cls.objects.get_or_create(
            user=user,
            event=event,
            defaults={'status': status, 'comment': comment}
        )
        
        if not created:
            rsvp.status = status
            rsvp.comment = comment
            rsvp.save()
        
        return rsvp
