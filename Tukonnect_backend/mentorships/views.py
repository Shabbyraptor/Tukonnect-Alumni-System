from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.core.exceptions import PermissionDenied
from django.db.models import Count, Q
from django.utils import timezone
from .models import MentorshipRequest, MentorshipSession
from .serializers import (
    MentorshipRequestListSerializer,
    MentorshipRequestDetailSerializer,
    MentorshipRequestCreateSerializer,
    MentorshipRequestUpdateSerializer,
    MentorshipSessionListSerializer,
    MentorshipSessionDetailSerializer,
    MentorshipSessionCreateUpdateSerializer,
    MentorshipSessionStatusUpdateSerializer,
    MentorshipSessionRescheduleSerializer,
    MentorshipStatsSerializer,
    UserMentorshipSummarySerializer
)


class MentorshipRequestListView(generics.ListAPIView):
    """
    List mentorship requests for the logged-in user
    """
    serializer_class = MentorshipRequestListSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        request_type = self.request.query_params.get('type', 'all')
        
        if request_type == 'sent':
            return MentorshipRequest.objects.filter(student=user).select_related('mentor')
        elif request_type == 'received':
            return MentorshipRequest.objects.filter(mentor=user).select_related('student')
        else:
            return MentorshipRequest.objects.filter(
                Q(student=user) | Q(mentor=user)
            ).select_related('student', 'mentor')


class MentorshipRequestDetailView(generics.RetrieveAPIView):
    """
    Retrieve a specific mentorship request
    """
    serializer_class = MentorshipRequestDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        return MentorshipRequest.objects.filter(
            Q(student=user) | Q(mentor=user)
        ).select_related('student', 'mentor')


class MentorshipRequestCreateView(generics.CreateAPIView):
    """
    Create a new mentorship request
    """
    serializer_class = MentorshipRequestCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        serializer.save(student=self.request.user)


class MentorshipRequestUpdateView(APIView):
    """
    Accept or reject a mentorship request (mentor only)
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, request_id):
        try:
            mentorship_request = MentorshipRequest.objects.get(
                id=request_id,
                mentor=request.user
            )
        except MentorshipRequest.DoesNotExist:
            return Response({
                'error': 'Mentorship request not found'
            }, status=status.HTTP_404_NOT_FOUND)
        
        if mentorship_request.status != 'pending':
            return Response({
                'error': 'Request has already been processed'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        serializer = MentorshipRequestUpdateSerializer(data=request.data)
        if serializer.is_valid():
            new_status = serializer.validated_data['status']
            
            if new_status == 'accepted':
                mentorship_request.accept()
            elif new_status == 'rejected':
                mentorship_request.reject()
            
            return Response({
                'message': f'Request {new_status} successfully',
                'request': MentorshipRequestDetailSerializer(mentorship_request).data
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class MentorshipSessionListView(generics.ListAPIView):
    """
    List mentorship sessions for the logged-in user
    """
    serializer_class = MentorshipSessionListSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        session_type = self.request.query_params.get('type', 'all')
        
        queryset = MentorshipSession.objects.filter(
            Q(mentor=user) | Q(mentee=user)
        ).select_related('mentor', 'mentee')
        
        if session_type == 'upcoming':
            queryset = queryset.filter(
                scheduled_date__gt=timezone.now(),
                status='scheduled'
            )
        elif session_type == 'past':
            queryset = queryset.filter(scheduled_date__lt=timezone.now())
        elif session_type == 'completed':
            queryset = queryset.filter(status='completed')
        elif session_type == 'cancelled':
            queryset = queryset.filter(status='cancelled')
        
        return queryset


class MentorshipSessionDetailView(generics.RetrieveAPIView):
    """
    Retrieve a specific mentorship session
    """
    serializer_class = MentorshipSessionDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        return MentorshipSession.objects.filter(
            Q(mentor=user) | Q(mentee=user)
        ).select_related('mentor', 'mentee')


class MentorshipSessionCreateView(generics.CreateAPIView):
    """
    Create a new mentorship session
    """
    serializer_class = MentorshipSessionCreateUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        if self.request.user.role not in ['alumni', 'admin']:
            raise PermissionDenied("Only mentors can create sessions")
        serializer.save()


class MentorshipSessionUpdateView(generics.UpdateAPIView):
    """
    Update a mentorship session
    """
    serializer_class = MentorshipSessionCreateUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        return MentorshipSession.objects.filter(
            Q(mentor=user) | Q(mentee=user)
        ).select_related('mentor', 'mentee')


class MentorshipSessionDeleteView(generics.DestroyAPIView):
    """
    Delete a mentorship session
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        return MentorshipSession.objects.filter(
            Q(mentor=user) | Q(mentee=user)
        )


class MentorshipSessionStatusUpdateView(APIView):
    """
    Update session status (complete, cancel, etc.)
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, session_id):
        try:
            session = MentorshipSession.objects.get(
                id=session_id,
                mentor=request.user
            )
        except MentorshipSession.DoesNotExist:
            return Response({
                'error': 'Session not found or you do not have permission'
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = MentorshipSessionStatusUpdateSerializer(data=request.data)
        if serializer.is_valid():
            new_status = serializer.validated_data['status']
            feedback = serializer.validated_data.get('feedback', '')
            
            if new_status == 'completed':
                session.complete(feedback)
            elif new_status == 'cancelled':
                session.cancel()
            else:
                session.status = new_status
                if feedback:
                    session.feedback = feedback
                session.save()
            
            return Response({
                'message': f'Session {new_status} successfully',
                'session': MentorshipSessionDetailSerializer(session).data
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class MentorshipSessionRescheduleView(APIView):
    """
    Reschedule a mentorship session
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, session_id):
        try:
            session = MentorshipSession.objects.get(
                id=session_id,
                mentor=request.user
            )
        except MentorshipSession.DoesNotExist:
            return Response({
                'error': 'Session not found or you do not have permission'
            }, status=status.HTTP_404_NOT_FOUND)
        
        serializer = MentorshipSessionRescheduleSerializer(data=request.data)
        if serializer.is_valid():
            new_date = serializer.validated_data['new_date']
            session.reschedule(new_date)
            
            return Response({
                'message': 'Session rescheduled successfully',
                'session': MentorshipSessionDetailSerializer(session).data
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class MentorshipStatsView(APIView):
    """
    Get mentorship statistics (admin only)
    """
    permission_classes = [permissions.IsAdminUser]
    
    def get(self, request):
        total_requests = MentorshipRequest.objects.count()
        pending_requests = MentorshipRequest.objects.filter(status='pending').count()
        accepted_requests = MentorshipRequest.objects.filter(status='accepted').count()
        rejected_requests = MentorshipRequest.objects.filter(status='rejected').count()
        
        total_sessions = MentorshipSession.objects.count()
        upcoming_sessions = MentorshipSession.objects.filter(
            scheduled_date__gt=timezone.now(),
            status='scheduled'
        ).count()
        completed_sessions = MentorshipSession.objects.filter(status='completed').count()
        cancelled_sessions = MentorshipSession.objects.filter(status='cancelled').count()
        
        requests_by_status = MentorshipRequest.objects.values('status').annotate(
            count=Count('id')
        ).order_by('status')
        request_status_dict = {item['status']: item['count'] for item in requests_by_status}
        
        sessions_by_status = MentorshipSession.objects.values('status').annotate(
            count=Count('id')
        ).order_by('status')
        session_status_dict = {item['status']: item['count'] for item in sessions_by_status}
        
        sessions_by_type = MentorshipSession.objects.values('session_type').annotate(
            count=Count('id')
        ).order_by('session_type')
        session_type_dict = {item['session_type']: item['count'] for item in sessions_by_type}
        
        stats_data = {
            'total_requests': total_requests,
            'pending_requests': pending_requests,
            'accepted_requests': accepted_requests,
            'rejected_requests': rejected_requests,
            'total_sessions': total_sessions,
            'upcoming_sessions': upcoming_sessions,
            'completed_sessions': completed_sessions,
            'cancelled_sessions': cancelled_sessions,
            'requests_by_status': request_status_dict,
            'sessions_by_status': session_status_dict,
            'sessions_by_type': session_type_dict
        }
        
        serializer = MentorshipStatsSerializer(stats_data)
        return Response(serializer.data)


class UserMentorshipSummaryView(APIView):
    """
    Get user's mentorship summary
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        user = request.user
        
        sent_requests = MentorshipRequest.objects.filter(student=user).count()
        received_requests = MentorshipRequest.objects.filter(mentor=user).count()
        
        active_mentorships = MentorshipRequest.objects.filter(
            Q(student=user) | Q(mentor=user),
            status='accepted'
        ).count()
        
        upcoming_sessions = MentorshipSession.objects.filter(
            Q(mentor=user) | Q(mentee=user),
            scheduled_date__gt=timezone.now(),
            status='scheduled'
        ).count()
        
        completed_sessions = MentorshipSession.objects.filter(
            Q(mentor=user) | Q(mentee=user),
            status='completed'
        ).count()
        
        total_sessions = MentorshipSession.objects.filter(
            Q(mentor=user) | Q(mentee=user)
        ).count()
        
        summary_data = {
            'sent_requests': sent_requests,
            'received_requests': received_requests,
            'active_mentorships': active_mentorships,
            'upcoming_sessions': upcoming_sessions,
            'completed_sessions': completed_sessions,
            'total_sessions': total_sessions
        }
        
        serializer = UserMentorshipSummarySerializer(summary_data)
        return Response(serializer.data)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def available_mentors(request):
    """
    Get list of available mentors
    """
    mentors = request.user._meta.model.objects.filter(
        role__in=['alumni', 'admin'],
        is_active=True
    ).exclude(
        id=request.user.id
    ).exclude(
        received_mentorship_requests__student=request.user,
        received_mentorship_requests__status__in=['pending', 'accepted']
    ).select_related().distinct()
    
    mentors_data = []
    for mentor in mentors:
        mentors_data.append({
            'id': mentor.id,
            'username': mentor.username,
            'full_name': mentor.full_name,
            'role': mentor.role,
            'faculty': mentor.faculty,
            'industry': mentor.industry,
            'bio': mentor.bio
        })
    
    return Response({
        'mentors': mentors_data
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def pending_requests_for_mentor(request):
    """
    Get pending requests for the logged-in mentor
    """
    if request.user.role not in ['alumni', 'admin']:
        return Response({
            'error': 'Only mentors can access this endpoint'
        }, status=status.HTTP_403_FORBIDDEN)
    
    pending_requests = MentorshipRequest.get_pending_requests_for_mentor(request.user)
    serializer = MentorshipRequestListSerializer(pending_requests, many=True)
    
    return Response({
        'pending_requests': serializer.data,
        'count': pending_requests.count()
    })