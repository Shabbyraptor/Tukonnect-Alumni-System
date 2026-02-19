from rest_framework import serializers
from django.utils import timezone
from .models import Job, Application


class JobListSerializer(serializers.ModelSerializer):
    """
    Serializer for job list display
    """
    posted_by_name = serializers.CharField(source='posted_by.full_name', read_only=True)
    posted_by_username = serializers.CharField(source='posted_by.username', read_only=True)
    employment_type_display = serializers.CharField(source='get_employment_type_display', read_only=True)
    experience_level_display = serializers.CharField(source='get_experience_level_display', read_only=True)
    is_expired = serializers.ReadOnlyField()
    is_accepting_applications = serializers.ReadOnlyField()
    application_count = serializers.ReadOnlyField()
    
    class Meta:
        model = Job
        fields = [
            'id', 'title', 'company', 'location', 'posted_by', 'posted_by_name', 'posted_by_username',
            'employment_type', 'employment_type_display', 'experience_level', 'experience_level_display',
            'salary_min', 'salary_max', 'is_remote', 'deadline', 'is_expired',
            'is_accepting_applications', 'application_count', 'created_at'
        ]


class JobDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for detailed job view
    """
    posted_by_name = serializers.CharField(source='posted_by.full_name', read_only=True)
    posted_by_username = serializers.CharField(source='posted_by.username', read_only=True)
    posted_by_role = serializers.CharField(source='posted_by.role', read_only=True)
    posted_by_industry = serializers.CharField(source='posted_by.industry', read_only=True)
    employment_type_display = serializers.CharField(source='get_employment_type_display', read_only=True)
    experience_level_display = serializers.CharField(source='get_experience_level_display', read_only=True)
    is_expired = serializers.ReadOnlyField()
    is_accepting_applications = serializers.ReadOnlyField()
    application_count = serializers.ReadOnlyField()
    
    class Meta:
        model = Job
        fields = [
            'id', 'title', 'description', 'company', 'location', 'posted_by',
            'posted_by_name', 'posted_by_username', 'posted_by_role', 'posted_by_industry',
            'employment_type', 'employment_type_display', 'experience_level', 'experience_level_display',
            'salary_min', 'salary_max', 'requirements', 'benefits', 'is_remote',
            'deadline', 'is_expired', 'is_accepting_applications', 'application_count',
            'created_at', 'updated_at'
        ]


class JobCreateUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating and updating jobs
    """
    class Meta:
        model = Job
        fields = [
            'title', 'description', 'company', 'location', 'deadline',
            'employment_type', 'experience_level', 'salary_min', 'salary_max',
            'requirements', 'benefits', 'is_remote'
        ]
    
    def validate_deadline(self, value):
        """Validate deadline is not in the past"""
        if value < timezone.now():
            raise serializers.ValidationError("Deadline cannot be in the past")
        return value
    
    def validate_salary_min(self, value):
        """Validate minimum salary is positive"""
        if value is not None and value <= 0:
            raise serializers.ValidationError("Minimum salary must be positive")
        return value
    
    def validate_salary_max(self, value):
        """Validate maximum salary is positive"""
        if value is not None and value <= 0:
            raise serializers.ValidationError("Maximum salary must be positive")
        return value
    
    def validate(self, attrs):
        """Validate salary range"""
        salary_min = attrs.get('salary_min')
        salary_max = attrs.get('salary_max')
        
        if salary_min and salary_max and salary_min > salary_max:
            raise serializers.ValidationError("Minimum salary cannot be greater than maximum salary")
        
        return attrs


class ApplicationListSerializer(serializers.ModelSerializer):
    """
    Serializer for application list display
    """
    job_title = serializers.CharField(source='job.title', read_only=True)
    job_company = serializers.CharField(source='job.company', read_only=True)
    applicant_name = serializers.CharField(source='applicant.full_name', read_only=True)
    applicant_username = serializers.CharField(source='applicant.username', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Application
        fields = [
            'id', 'job', 'job_title', 'job_company', 'applicant', 'applicant_name',
            'applicant_username', 'status', 'status_display', 'expected_salary',
            'availability_date', 'created_at', 'updated_at'
        ]


class ApplicationDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for detailed application view
    """
    job_title = serializers.CharField(source='job.title', read_only=True)
    job_company = serializers.CharField(source='job.company', read_only=True)
    job_description = serializers.CharField(source='job.description', read_only=True)
    applicant_name = serializers.CharField(source='applicant.full_name', read_only=True)
    applicant_username = serializers.CharField(source='applicant.username', read_only=True)
    applicant_email = serializers.CharField(source='applicant.email', read_only=True)
    applicant_role = serializers.CharField(source='applicant.role', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = Application
        fields = [
            'id', 'job', 'job_title', 'job_company', 'job_description',
            'applicant', 'applicant_name', 'applicant_username', 'applicant_email', 'applicant_role',
            'resume', 'status', 'status_display', 'cover_letter', 'expected_salary',
            'availability_date', 'notes', 'interview_date', 'interview_notes',
            'created_at', 'updated_at'
        ]


class ApplicationCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating job applications
    """
    class Meta:
        model = Application
        fields = [
            'job', 'resume', 'cover_letter', 'expected_salary',
            'availability_date', 'notes'
        ]
    
    def validate_job(self, value):
        """Validate job is accepting applications"""
        if not value.is_accepting_applications:
            raise serializers.ValidationError("This job is no longer accepting applications")
        return value
    
    def validate_expected_salary(self, value):
        """Validate expected salary is positive"""
        if value is not None and value <= 0:
            raise serializers.ValidationError("Expected salary must be positive")
        return value
    
    def validate_availability_date(self, value):
        """Validate availability date is not in the past"""
        if value and value < timezone.now().date():
            raise serializers.ValidationError("Availability date cannot be in the past")
        return value
    
    def validate(self, attrs):
        """Validate user hasn't already applied"""
        job = attrs.get('job')
        applicant = self.context['request'].user
        
        if Application.objects.filter(job=job, applicant=applicant).exists():
            raise serializers.ValidationError("You have already applied for this job")
        
        return attrs


class ApplicationUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating application status (employer only)
    """
    class Meta:
        model = Application
        fields = ['status', 'interview_date', 'interview_notes']
    
    def validate_status(self, value):
        """Validate status change"""
        valid_statuses = ['applied', 'shortlisted', 'rejected', 'hired']
        if value not in valid_statuses:
            raise serializers.ValidationError(f"Status must be one of: {', '.join(valid_statuses)}")
        return value


class JobStatsSerializer(serializers.Serializer):
    """
    Serializer for job statistics
    """
    total_jobs = serializers.IntegerField()
    active_jobs = serializers.IntegerField()
    expired_jobs = serializers.IntegerField()
    total_applications = serializers.IntegerField()
    applications_by_status = serializers.DictField()
    jobs_by_employment_type = serializers.DictField()
    jobs_by_experience_level = serializers.DictField()
    top_companies = serializers.DictField()


class UserJobSummarySerializer(serializers.Serializer):
    """
    Serializer for user's job summary
    """
    posted_jobs = serializers.IntegerField()
    active_jobs = serializers.IntegerField()
    total_applications = serializers.IntegerField()
    applications_by_status = serializers.DictField()
    shortlisted_applications = serializers.IntegerField()
    hired_applications = serializers.IntegerField()


class JobSearchSerializer(serializers.Serializer):
    """
    Serializer for job search parameters
    """
    search = serializers.CharField(required=False, help_text='Search in title, description, company')
    company = serializers.CharField(required=False, help_text='Filter by company')
    location = serializers.CharField(required=False, help_text='Filter by location')
    employment_type = serializers.CharField(required=False, help_text='Filter by employment type')
    experience_level = serializers.CharField(required=False, help_text='Filter by experience level')
    is_remote = serializers.BooleanField(required=False, help_text='Filter by remote work')
    salary_min = serializers.DecimalField(max_digits=10, decimal_places=2, required=False, help_text='Minimum salary')
    salary_max = serializers.DecimalField(max_digits=10, decimal_places=2, required=False, help_text='Maximum salary')
    posted_by = serializers.IntegerField(required=False, help_text='Filter by job poster')
