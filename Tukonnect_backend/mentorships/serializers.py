from rest_framework import serializers
from django.utils import timezone
from .models import MentorshipRequest, MentorshipSession


class MentorshipRequestListSerializer(serializers.ModelSerializer):
    """
    Serializer for mentorship request list display
    """
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    student_username = serializers.CharField(source='student.username', read_only=True)
    student_role = serializers.CharField(source='student.role', read_only=True)
    mentor_name = serializers.CharField(source='mentor.full_name', read_only=True)
    mentor_username = serializers.CharField(source='mentor.username', read_only=True)
    mentor_role = serializers.CharField(source='mentor.role', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = MentorshipRequest
        fields = [
            'id', 'student', 'student_name', 'student_username', 'student_role',
            'mentor', 'mentor_name', 'mentor_username', 'mentor_role',
            'status', 'status_display', 'subject', 'message',
            'expected_duration', 'goals', 'created_at', 'updated_at'
        ]


class MentorshipRequestDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for detailed mentorship request view
    """
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    student_username = serializers.CharField(source='student.username', read_only=True)
    student_role = serializers.CharField(source='student.role', read_only=True)
    student_faculty = serializers.CharField(source='student.faculty', read_only=True)
    student_industry = serializers.CharField(source='student.industry', read_only=True)
    mentor_name = serializers.CharField(source='mentor.full_name', read_only=True)
    mentor_username = serializers.CharField(source='mentor.username', read_only=True)
    mentor_role = serializers.CharField(source='mentor.role', read_only=True)
    mentor_faculty = serializers.CharField(source='mentor.faculty', read_only=True)
    mentor_industry = serializers.CharField(source='mentor.industry', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = MentorshipRequest
        fields = [
            'id', 'student', 'student_name', 'student_username', 'student_role',
            'student_faculty', 'student_industry', 'mentor', 'mentor_name',
            'mentor_username', 'mentor_role', 'mentor_faculty', 'mentor_industry',
            'status', 'status_display', 'subject', 'message', 'expected_duration',
            'goals', 'created_at', 'updated_at'
        ]


class MentorshipRequestCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating mentorship requests
    """
    class Meta:
        model = MentorshipRequest
        fields = [
            'mentor', 'subject', 'message', 'expected_duration', 'goals'
        ]
    
    def validate_mentor(self, value):
        """Validate that mentor is not the same as student"""
        student = self.context['request'].user
        if value == student:
            raise serializers.ValidationError("Cannot request mentorship from yourself")
        
        # Check if user is a mentor or admin
        if value.role not in ['alumni', 'admin']:
            raise serializers.ValidationError(f"Selected user ({value.username}) is not available for mentorship. Only alumni and admin users can be mentors.")
        
        # Check if there's already a request between these users
        if MentorshipRequest.objects.filter(student=student, mentor=value).exists():
            raise serializers.ValidationError("You have already sent a request to this mentor")
        
        return value
    
    def validate_subject(self, value):
        """Validate subject is not empty"""
        if not value.strip():
            raise serializers.ValidationError("Subject cannot be empty")
        return value


class MentorshipRequestUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating mentorship requests (accept/reject)
    """
    class Meta:
        model = MentorshipRequest
        fields = ['status']
    
    def validate_status(self, value):
        """Validate status change"""
        if value not in ['accepted', 'rejected']:
            raise serializers.ValidationError("Status must be 'accepted' or 'rejected'")
        return value


class MentorshipSessionListSerializer(serializers.ModelSerializer):
    """
    Serializer for mentorship session list display
    """
    mentor_name = serializers.CharField(source='mentor.full_name', read_only=True)
    mentor_username = serializers.CharField(source='mentor.username', read_only=True)
    mentee_name = serializers.CharField(source='mentee.full_name', read_only=True)
    mentee_username = serializers.CharField(source='mentee.username', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    session_type_display = serializers.CharField(source='get_session_type_display', read_only=True)
    is_past = serializers.ReadOnlyField()
    is_upcoming = serializers.ReadOnlyField()
    
    class Meta:
        model = MentorshipSession
        fields = [
            'id', 'mentor', 'mentor_name', 'mentor_username',
            'mentee', 'mentee_name', 'mentee_username',
            'topic', 'scheduled_date', 'duration_minutes',
            'session_type', 'session_type_display', 'status',
            'status_display', 'location', 'meeting_link',
            'is_past', 'is_upcoming', 'created_at', 'updated_at'
        ]


class MentorshipSessionDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for detailed mentorship session view
    """
    mentor_name = serializers.CharField(source='mentor.full_name', read_only=True)
    mentor_username = serializers.CharField(source='mentor.username', read_only=True)
    mentor_role = serializers.CharField(source='mentor.role', read_only=True)
    mentee_name = serializers.CharField(source='mentee.full_name', read_only=True)
    mentee_username = serializers.CharField(source='mentee.username', read_only=True)
    mentee_role = serializers.CharField(source='mentee.role', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    session_type_display = serializers.CharField(source='get_session_type_display', read_only=True)
    is_past = serializers.ReadOnlyField()
    is_upcoming = serializers.ReadOnlyField()
    
    class Meta:
        model = MentorshipSession
        fields = [
            'id', 'mentor', 'mentor_name', 'mentor_username', 'mentor_role',
            'mentee', 'mentee_name', 'mentee_username', 'mentee_role',
            'topic', 'scheduled_date', 'duration_minutes', 'session_type',
            'session_type_display', 'status', 'status_display',
            'location', 'meeting_link', 'notes', 'feedback',
            'is_past', 'is_upcoming', 'created_at', 'updated_at'
        ]


class MentorshipSessionCreateUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating and updating mentorship sessions
    """
    class Meta:
        model = MentorshipSession
        fields = [
            'mentor', 'mentee', 'topic', 'scheduled_date', 'duration_minutes',
            'session_type', 'location', 'meeting_link', 'notes'
        ]
    
    def validate_scheduled_date(self, value):
        """Validate scheduled date is not in the past"""
        if value < timezone.now():
            raise serializers.ValidationError("Scheduled date cannot be in the past")
        return value
    
    def validate_duration_minutes(self, value):
        """Validate duration is reasonable"""
        if value <= 0:
            raise serializers.ValidationError("Duration must be positive")
        if value > 480:  # 8 hours
            raise serializers.ValidationError("Duration cannot exceed 8 hours")
        return value
    
    def validate(self, attrs):
        """Validate mentor and mentee relationship"""
        mentor = attrs.get('mentor')
        mentee = attrs.get('mentee')
        
        if mentor == mentee:
            raise serializers.ValidationError("Mentor and mentee cannot be the same person")
        
        # Check if there's an active mentorship between these users
        active_mentorship = MentorshipRequest.objects.filter(
            student=mentee,
            mentor=mentor,
            status='accepted'
        ).exists()
        
        if not active_mentorship:
            raise serializers.ValidationError("No active mentorship relationship between these users")
        
        return attrs


class MentorshipSessionStatusUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating session status
    """
    class Meta:
        model = MentorshipSession
        fields = ['status', 'feedback']
    
    def validate_status(self, value):
        """Validate status change"""
        valid_statuses = ['scheduled', 'completed', 'cancelled', 'rescheduled']
        if value not in valid_statuses:
            raise serializers.ValidationError(f"Status must be one of: {', '.join(valid_statuses)}")
        return value


class MentorshipSessionRescheduleSerializer(serializers.Serializer):
    """
    Serializer for rescheduling sessions
    """
    new_date = serializers.DateTimeField()
    
    def validate_new_date(self, value):
        """Validate new date is not in the past"""
        if value < timezone.now():
            raise serializers.ValidationError("New date cannot be in the past")
        return value


class MentorshipStatsSerializer(serializers.Serializer):
    """
    Serializer for mentorship statistics
    """
    total_requests = serializers.IntegerField()
    pending_requests = serializers.IntegerField()
    accepted_requests = serializers.IntegerField()
    rejected_requests = serializers.IntegerField()
    total_sessions = serializers.IntegerField()
    upcoming_sessions = serializers.IntegerField()
    completed_sessions = serializers.IntegerField()
    cancelled_sessions = serializers.IntegerField()
    requests_by_status = serializers.DictField()
    sessions_by_status = serializers.DictField()
    sessions_by_type = serializers.DictField()


class UserMentorshipSummarySerializer(serializers.Serializer):
    """
    Serializer for user's mentorship summary
    """
    sent_requests = serializers.IntegerField()
    received_requests = serializers.IntegerField()
    active_mentorships = serializers.IntegerField()
    upcoming_sessions = serializers.IntegerField()
    completed_sessions = serializers.IntegerField()
    total_sessions = serializers.IntegerField()
