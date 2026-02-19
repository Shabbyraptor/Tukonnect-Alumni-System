from django.db import models
from django.conf import settings
from django.utils import timezone


class Job(models.Model):
    """
    Model for job postings
    """
    EMPLOYMENT_TYPE_CHOICES = [
        ('full_time', 'Full Time'),
        ('part_time', 'Part Time'),
        ('contract', 'Contract'),
        ('internship', 'Internship'),
        ('freelance', 'Freelance'),
        ('temporary', 'Temporary'),
    ]
    
    EXPERIENCE_LEVEL_CHOICES = [
        ('entry', 'Entry Level'),
        ('mid', 'Mid Level'),
        ('senior', 'Senior Level'),
        ('executive', 'Executive Level'),
    ]
    
    title = models.CharField(
        max_length=200,
        help_text='Job title'
    )
    
    description = models.TextField(
        help_text='Job description and requirements'
    )
    
    company = models.CharField(
        max_length=200,
        help_text='Company name'
    )
    
    location = models.CharField(
        max_length=200,
        help_text='Job location'
    )
    
    posted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='posted_jobs',
        help_text='User who posted the job'
    )
    
    deadline = models.DateTimeField(
        help_text='Application deadline'
    )
    
    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text='When the job was posted'
    )
    
    updated_at = models.DateTimeField(
        auto_now=True,
        help_text='When the job was last updated'
    )
    
    # Additional fields for enhanced functionality
    employment_type = models.CharField(
        max_length=20,
        choices=EMPLOYMENT_TYPE_CHOICES,
        default='full_time',
        help_text='Type of employment'
    )
    
    experience_level = models.CharField(
        max_length=20,
        choices=EXPERIENCE_LEVEL_CHOICES,
        default='entry',
        help_text='Required experience level'
    )
    
    salary_min = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        help_text='Minimum salary'
    )
    
    salary_max = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        help_text='Maximum salary'
    )
    
    requirements = models.TextField(
        blank=True,
        help_text='Job requirements and qualifications'
    )
    
    benefits = models.TextField(
        blank=True,
        help_text='Job benefits and perks'
    )
    
    is_active = models.BooleanField(
        default=True,
        help_text='Whether the job posting is active'
    )
    
    is_remote = models.BooleanField(
        default=False,
        help_text='Whether the job allows remote work'
    )
    
    application_count = models.PositiveIntegerField(
        default=0,
        help_text='Number of applications received'
    )
    
    class Meta:
        db_table = 'jobs_job'
        verbose_name = 'Job'
        verbose_name_plural = 'Jobs'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['posted_by', 'created_at']),
            models.Index(fields=['company', 'created_at']),
            models.Index(fields=['location', 'created_at']),
            models.Index(fields=['employment_type', 'created_at']),
            models.Index(fields=['experience_level', 'created_at']),
            models.Index(fields=['is_active', 'deadline']),
            models.Index(fields=['deadline']),
        ]
    
    def __str__(self):
        return f"{self.title} at {self.company}"
    
    @property
    def is_expired(self):
        """Check if job application deadline has passed"""
        return self.deadline < timezone.now()
    
    @property
    def is_accepting_applications(self):
        """Check if job is still accepting applications"""
        return self.is_active and not self.is_expired
    
    def get_application_count(self):
        """Get the actual count of applications"""
        return self.applications.count()
    
    def update_application_count(self):
        """Update the application count"""
        self.application_count = self.get_application_count()
        self.save(update_fields=['application_count'])
    
    @classmethod
    def get_active_jobs(cls):
        """Get all active jobs that are still accepting applications"""
        return cls.objects.filter(
            is_active=True,
            deadline__gt=timezone.now()
        )
    
    @classmethod
    def get_jobs_by_company(cls, company):
        """Get all jobs by a specific company"""
        return cls.objects.filter(company__icontains=company)
    
    @classmethod
    def get_jobs_by_location(cls, location):
        """Get all jobs in a specific location"""
        return cls.objects.filter(location__icontains=location)


class Application(models.Model):
    """
    Model for job applications
    """
    STATUS_CHOICES = [
        ('applied', 'Applied'),
        ('shortlisted', 'Shortlisted'),
        ('rejected', 'Rejected'),
        ('hired', 'Hired'),
    ]
    
    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name='applications',
        help_text='Job being applied for'
    )
    
    applicant = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='job_applications',
        help_text='User applying for the job'
    )
    
    resume = models.FileField(
        upload_to='resumes/',
        help_text='Applicant resume file'
    )
    
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='applied',
        help_text='Application status'
    )
    
    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text='When the application was submitted'
    )
    
    updated_at = models.DateTimeField(
        auto_now=True,
        help_text='When the application was last updated'
    )
    
    # Additional fields for enhanced functionality
    cover_letter = models.TextField(
        blank=True,
        help_text='Cover letter from applicant'
    )
    
    expected_salary = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        help_text='Expected salary from applicant'
    )
    
    availability_date = models.DateField(
        null=True,
        blank=True,
        help_text='When applicant is available to start'
    )
    
    notes = models.TextField(
        blank=True,
        help_text='Additional notes from applicant'
    )
    
    interview_date = models.DateTimeField(
        null=True,
        blank=True,
        help_text='Scheduled interview date'
    )
    
    interview_notes = models.TextField(
        blank=True,
        help_text='Interview notes and feedback'
    )
    
    class Meta:
        db_table = 'jobs_application'
        verbose_name = 'Application'
        verbose_name_plural = 'Applications'
        unique_together = ['job', 'applicant']
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['job', 'status']),
            models.Index(fields=['applicant', 'status']),
            models.Index(fields=['status', 'created_at']),
            models.Index(fields=['job', 'applicant']),
        ]
    
    def __str__(self):
        return f"{self.applicant.username} - {self.job.title} ({self.get_status_display()})"
    
    def save(self, *args, **kwargs):
        """Override save to update job application count"""
        is_new = self.pk is None
        super().save(*args, **kwargs)
        
        if is_new:
            # Update job application count when new application is created
            self.job.update_application_count()
    
    def delete(self, *args, **kwargs):
        """Override delete to update job application count"""
        job = self.job
        super().delete(*args, **kwargs)
        job.update_application_count()
    
    def update_status(self, new_status, notes=''):
        """Update application status"""
        self.status = new_status
        if notes:
            self.interview_notes = notes
        self.save(update_fields=['status', 'interview_notes', 'updated_at'])
    
    @classmethod
    def get_applications_for_job(cls, job):
        """Get all applications for a specific job"""
        return cls.objects.filter(job=job).select_related('applicant')
    
    @classmethod
    def get_applications_by_user(cls, user):
        """Get all applications by a specific user"""
        return cls.objects.filter(applicant=user).select_related('job')
    
    @classmethod
    def get_applications_by_status(cls, status):
        """Get all applications with a specific status"""
        return cls.objects.filter(status=status).select_related('job', 'applicant')
