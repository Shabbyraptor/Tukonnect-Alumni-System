from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.core.exceptions import PermissionDenied
from django.db.models import Count, Q
from django.utils import timezone
from .models import Job, Application
from .serializers import (
    JobListSerializer,
    JobDetailSerializer,
    JobCreateUpdateSerializer,
    ApplicationListSerializer,
    ApplicationDetailSerializer,
    ApplicationCreateSerializer,
    ApplicationUpdateSerializer,
    JobStatsSerializer,
    UserJobSummarySerializer
)


class JobListView(generics.ListAPIView):
    """
    List all active jobs with filtering and search
    """
    serializer_class = JobListSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        queryset = Job.objects.filter(is_active=True).select_related('posted_by')
        
        # Apply filters
        search = self.request.query_params.get('search', None)
        company = self.request.query_params.get('company', None)
        location = self.request.query_params.get('location', None)
        employment_type = self.request.query_params.get('employment_type', None)
        experience_level = self.request.query_params.get('experience_level', None)
        is_remote = self.request.query_params.get('is_remote', None)
        salary_min = self.request.query_params.get('salary_min', None)
        salary_max = self.request.query_params.get('salary_max', None)
        posted_by = self.request.query_params.get('posted_by', None)
        
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search) |
                Q(company__icontains=search)
            )
        
        if company:
            queryset = queryset.filter(company__icontains=company)
        
        if location:
            queryset = queryset.filter(location__icontains=location)
        
        if employment_type:
            queryset = queryset.filter(employment_type=employment_type)
        
        if experience_level:
            queryset = queryset.filter(experience_level=experience_level)
        
        if is_remote is not None:
            queryset = queryset.filter(is_remote=is_remote.lower() == 'true')
        
        if salary_min:
            queryset = queryset.filter(salary_min__gte=salary_min)
        
        if salary_max:
            queryset = queryset.filter(salary_max__lte=salary_max)
        
        if posted_by:
            queryset = queryset.filter(posted_by_id=posted_by)
        
        return queryset.order_by('-created_at')


class JobDetailView(generics.RetrieveAPIView):
    """
    Retrieve a specific job
    """
    serializer_class = JobDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Job.objects.filter(is_active=True).select_related('posted_by')


class JobCreateView(generics.CreateAPIView):
    """
    Create a new job posting (alumni/admin only)
    """
    serializer_class = JobCreateUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        if self.request.user.role not in ['alumni', 'admin']:
            raise PermissionDenied("Only alumni and admins can post jobs")
        serializer.save(posted_by=self.request.user)


class JobUpdateView(generics.UpdateAPIView):
    """
    Update a job posting (job poster or admin only)
    """
    serializer_class = JobCreateUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Job.objects.all()
        return Job.objects.filter(posted_by=user)


class JobDeleteView(generics.DestroyAPIView):
    """
    Delete a job posting (job poster or admin only)
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Job.objects.all()
        return Job.objects.filter(posted_by=user)


class ApplicationListView(generics.ListAPIView):
    """
    List job applications for the logged-in user
    """
    serializer_class = ApplicationListSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        application_type = self.request.query_params.get('type', 'my_applications')
        
        if application_type == 'my_applications':
            return Application.objects.filter(applicant=user).select_related('job')
        elif application_type == 'job_applications':
            if user.role in ['alumni', 'admin']:
                return Application.objects.filter(job__posted_by=user).select_related('job', 'applicant')
            else:
                return Application.objects.none()
        else:
            return Application.objects.filter(applicant=user).select_related('job')


class ApplicationDetailView(generics.RetrieveAPIView):
    """
    Retrieve a specific application
    """
    serializer_class = ApplicationDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        return Application.objects.filter(
            Q(applicant=user) | Q(job__posted_by=user)
        ).select_related('job', 'applicant')


class ApplicationCreateView(generics.CreateAPIView):
    """
    Create a new job application
    """
    serializer_class = ApplicationCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        serializer.save(applicant=self.request.user)


class ApplicationUpdateView(generics.UpdateAPIView):
    """
    Update application status (job poster or admin only)
    """
    serializer_class = ApplicationUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Application.objects.all()
        return Application.objects.filter(job__posted_by=user)


class ApplicationDeleteView(generics.DestroyAPIView):
    """
    Delete an application (applicant or job poster or admin)
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Application.objects.all()
        return Application.objects.filter(
            Q(applicant=user) | Q(job__posted_by=user)
        )


class JobApplicationsView(generics.ListAPIView):
    """
    List applications for a specific job (job poster or admin only)
    """
    serializer_class = ApplicationListSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        job_id = self.kwargs['job_id']
        user = self.request.user
        
        try:
            job = Job.objects.get(id=job_id)
        except Job.DoesNotExist:
            return Application.objects.none()
        
        if user.role == 'admin' or job.posted_by == user:
            return Application.objects.filter(job=job).select_related('applicant')
        
        return Application.objects.none()


class JobStatsView(APIView):
    """
    Get job statistics (admin only)
    """
    permission_classes = [permissions.IsAdminUser]
    
    def get(self, request):
        total_jobs = Job.objects.count()
        active_jobs = Job.objects.filter(is_active=True).count()
        expired_jobs = Job.objects.filter(deadline__lt=timezone.now()).count()
        
        total_applications = Application.objects.count()
        
        applications_by_status = Application.objects.values('status').annotate(
            count=Count('id')
        ).order_by('status')
        app_status_dict = {item['status']: item['count'] for item in applications_by_status}
        
        jobs_by_employment_type = Job.objects.values('employment_type').annotate(
            count=Count('id')
        ).order_by('employment_type')
        emp_type_dict = {item['employment_type']: item['count'] for item in jobs_by_employment_type}
        
        jobs_by_experience_level = Job.objects.values('experience_level').annotate(
            count=Count('id')
        ).order_by('experience_level')
        exp_level_dict = {item['experience_level']: item['count'] for item in jobs_by_experience_level}
        
        top_companies = Job.objects.values('company').annotate(
            count=Count('id')
        ).order_by('-count')[:10]
        top_companies_dict = {item['company']: item['count'] for item in top_companies}
        
        stats_data = {
            'total_jobs': total_jobs,
            'active_jobs': active_jobs,
            'expired_jobs': expired_jobs,
            'total_applications': total_applications,
            'applications_by_status': app_status_dict,
            'jobs_by_employment_type': emp_type_dict,
            'jobs_by_experience_level': exp_level_dict,
            'top_companies': top_companies_dict
        }
        
        serializer = JobStatsSerializer(stats_data)
        return Response(serializer.data)


class UserJobSummaryView(APIView):
    """
    Get user's job summary
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        user = request.user
        
        posted_jobs = Job.objects.filter(posted_by=user).count()
        active_jobs = Job.objects.filter(posted_by=user, is_active=True).count()
        
        total_applications = Application.objects.filter(applicant=user).count()
        
        applications_by_status = Application.objects.filter(applicant=user).values('status').annotate(
            count=Count('id')
        ).order_by('status')
        app_status_dict = {item['status']: item['count'] for item in applications_by_status}
        
        shortlisted_applications = Application.objects.filter(applicant=user, status='shortlisted').count()
        hired_applications = Application.objects.filter(applicant=user, status='hired').count()
        
        summary_data = {
            'posted_jobs': posted_jobs,
            'active_jobs': active_jobs,
            'total_applications': total_applications,
            'applications_by_status': app_status_dict,
            'shortlisted_applications': shortlisted_applications,
            'hired_applications': hired_applications
        }
        
        serializer = UserJobSummarySerializer(summary_data)
        return Response(serializer.data)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def my_posted_jobs(request):
    """
    Get jobs posted by the logged-in user
    """
    if request.user.role not in ['alumni', 'admin']:
        return Response({
            'error': 'Only alumni and admins can post jobs'
        }, status=status.HTTP_403_FORBIDDEN)
    
    jobs = Job.objects.filter(posted_by=request.user).select_related('posted_by')
    serializer = JobListSerializer(jobs, many=True)
    
    return Response({
        'jobs': serializer.data,
        'count': jobs.count()
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def my_applications(request):
    """
    Get applications submitted by the logged-in user
    """
    applications = Application.objects.filter(applicant=request.user).select_related('job')
    serializer = ApplicationListSerializer(applications, many=True)
    
    return Response({
        'applications': serializer.data,
        'count': applications.count()
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def job_categories(request):
    """
    Get available job categories and filters
    """
    employment_types = [{'value': choice[0], 'label': choice[1]} for choice in Job.EMPLOYMENT_TYPE_CHOICES]
    experience_levels = [{'value': choice[0], 'label': choice[1]} for choice in Job.EXPERIENCE_LEVEL_CHOICES]
    
    return Response({
        'employment_types': employment_types,
        'experience_levels': experience_levels
    })
