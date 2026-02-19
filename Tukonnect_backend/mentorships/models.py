from django.db import models
from django.conf import settings
from django.utils import timezone


class MentorshipRequest(models.Model):
    """
    Model for mentorship requests from students to mentors
    """
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('rejected', 'Rejected'),
    ]
    
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='sent_mentorship_requests',
        help_text='Student requesting mentorship'
    )
    
    mentor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='received_mentorship_requests',
        help_text='Mentor being requested'
    )
    
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='pending',
        help_text='Status of the mentorship request'
    )
    
    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text='When the request was created'
    )
    
    updated_at = models.DateTimeField(
        auto_now=True,
        help_text='When the request was last updated'
    )
    
    # Additional fields for enhanced functionality
    message = models.TextField(
        blank=True,
        help_text='Message from student to mentor'
    )
    
    subject = models.CharField(
        max_length=200,
        blank=True,
        help_text='Subject or topic for mentorship'
    )
    
    expected_duration = models.CharField(
        max_length=100,
        blank=True,
        help_text='Expected duration of mentorship'
    )
    
    goals = models.TextField(
        blank=True,
        help_text='Student goals for the mentorship'
    )
    
    class Meta:
        db_table = 'mentorships_mentorshiprequest'
        verbose_name = 'Mentorship Request'
        verbose_name_plural = 'Mentorship Requests'
        unique_together = ['student', 'mentor']
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['mentor', 'status']),
            models.Index(fields=['student', 'status']),
            models.Index(fields=['status', 'created_at']),
        ]
    
    def __str__(self):
        return f"{self.student.username} -> {self.mentor.username} ({self.get_status_display()})"
    
    def accept(self):
        """Accept the mentorship request"""
        self.status = 'accepted'
        self.save(update_fields=['status', 'updated_at'])
    
    def reject(self):
        """Reject the mentorship request"""
        self.status = 'rejected'
        self.save(update_fields=['status', 'updated_at'])
    
    @classmethod
    def get_pending_requests_for_mentor(cls, mentor):
        """Get pending requests for a specific mentor"""
        return cls.objects.filter(mentor=mentor, status='pending')
    
    @classmethod
    def get_requests_for_student(cls, student):
        """Get all requests sent by a student"""
        return cls.objects.filter(student=student)
    
    @classmethod
    def get_active_mentorships(cls, user):
        """Get active mentorships for a user (as student or mentor)"""
        return cls.objects.filter(
            models.Q(student=user) | models.Q(mentor=user),
            status='accepted'
        )


class MentorshipSession(models.Model):
    """
    Model for mentorship sessions between mentors and mentees
    """
    mentor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='mentor_sessions',
        help_text='Mentor conducting the session'
    )
    
    mentee = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='mentee_sessions',
        help_text='Mentee attending the session'
    )
    
    topic = models.CharField(
        max_length=200,
        help_text='Topic or subject of the session'
    )
    
    scheduled_date = models.DateTimeField(
        help_text='Scheduled date and time for the session'
    )
    
    notes = models.TextField(
        blank=True,
        help_text='Session notes or agenda'
    )
    
    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text='When the session was created'
    )
    
    updated_at = models.DateTimeField(
        auto_now=True,
        help_text='When the session was last updated'
    )
    
    # Additional fields for enhanced functionality
    duration_minutes = models.PositiveIntegerField(
        default=60,
        help_text='Duration of the session in minutes'
    )
    
    session_type = models.CharField(
        max_length=50,
        choices=[
            ('one_on_one', 'One-on-One'),
            ('group', 'Group Session'),
            ('workshop', 'Workshop'),
            ('presentation', 'Presentation'),
            ('other', 'Other'),
        ],
        default='one_on_one',
        help_text='Type of mentorship session'
    )
    
    status = models.CharField(
        max_length=20,
        choices=[
            ('scheduled', 'Scheduled'),
            ('completed', 'Completed'),
            ('cancelled', 'Cancelled'),
            ('rescheduled', 'Rescheduled'),
        ],
        default='scheduled',
        help_text='Status of the session'
    )
    
    meeting_link = models.URLField(
        blank=True,
        help_text='Meeting link for online sessions'
    )
    
    location = models.CharField(
        max_length=200,
        blank=True,
        help_text='Location for in-person sessions'
    )
    
    feedback = models.TextField(
        blank=True,
        help_text='Session feedback or summary'
    )
    
    class Meta:
        db_table = 'mentorships_mentorshipsession'
        verbose_name = 'Mentorship Session'
        verbose_name_plural = 'Mentorship Sessions'
        ordering = ['-scheduled_date']
        indexes = [
            models.Index(fields=['mentor', 'scheduled_date']),
            models.Index(fields=['mentee', 'scheduled_date']),
            models.Index(fields=['status', 'scheduled_date']),
            models.Index(fields=['scheduled_date']),
        ]
    
    def __str__(self):
        return f"{self.topic} - {self.mentor.username} & {self.mentee.username} ({self.scheduled_date.strftime('%Y-%m-%d %H:%M')})"
    
    @property
    def is_past(self):
        """Check if session is in the past"""
        return self.scheduled_date < timezone.now()
    
    @property
    def is_upcoming(self):
        """Check if session is upcoming"""
        return self.scheduled_date > timezone.now()
    
    def complete(self, feedback=''):
        """Mark session as completed"""
        self.status = 'completed'
        if feedback:
            self.feedback = feedback
        self.save(update_fields=['status', 'feedback', 'updated_at'])
    
    def cancel(self):
        """Cancel the session"""
        self.status = 'cancelled'
        self.save(update_fields=['status', 'updated_at'])
    
    def reschedule(self, new_date):
        """Reschedule the session"""
        self.scheduled_date = new_date
        self.status = 'rescheduled'
        self.save(update_fields=['scheduled_date', 'status', 'updated_at'])
    
    @classmethod
    def get_sessions_for_user(cls, user):
        """Get all sessions for a user (as mentor or mentee)"""
        return cls.objects.filter(
            models.Q(mentor=user) | models.Q(mentee=user)
        )
    
    @classmethod
    def get_upcoming_sessions(cls, user):
        """Get upcoming sessions for a user"""
        return cls.objects.filter(
            models.Q(mentor=user) | models.Q(mentee=user),
            scheduled_date__gt=timezone.now(),
            status='scheduled'
        )
    
    @classmethod
    def get_past_sessions(cls, user):
        """Get past sessions for a user"""
        return cls.objects.filter(
            models.Q(mentor=user) | models.Q(mentee=user),
            scheduled_date__lt=timezone.now()
        )
