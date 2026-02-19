from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Count, Q
from django.utils import timezone
from .models import Event, RSVP
from .serializers import (
    EventListSerializer,
    EventDetailSerializer,
    EventCreateUpdateSerializer,
    RSVPSerializer,
    RSVPCreateUpdateSerializer,
    EventAttendeesSerializer,
    UserEventsSerializer,
    EventStatsSerializer
)


class EventListView(generics.ListAPIView):
    """
    List all events with filtering options
    """
    serializer_class = EventListSerializer
    permission_classes = [permissions.AllowAny]
    
    def get_queryset(self):
        queryset = Event.objects.filter(is_active=True).select_related('created_by')
        
        # Filter by category
        category = self.request.query_params.get('category', None)
        if category:
            queryset = queryset.filter(category=category)
        
        # Filter by date range
        date_from = self.request.query_params.get('date_from', None)
        date_to = self.request.query_params.get('date_to', None)
        
        if date_from:
            try:
                date_from = timezone.datetime.fromisoformat(date_from.replace('Z', '+00:00'))
                queryset = queryset.filter(date__gte=date_from)
            except ValueError:
                pass
        
        if date_to:
            try:
                date_to = timezone.datetime.fromisoformat(date_to.replace('Z', '+00:00'))
                queryset = queryset.filter(date__lte=date_to)
            except ValueError:
                pass
        
        # Filter by upcoming/past
        time_filter = self.request.query_params.get('time_filter', None)
        if time_filter == 'upcoming':
            queryset = queryset.filter(date__gt=timezone.now())
        elif time_filter == 'past':
            queryset = queryset.filter(date__lt=timezone.now())
        
        # Search by title or description
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(description__icontains=search)
            )
        
        return queryset


class EventDetailView(generics.RetrieveAPIView):
    """
    Retrieve a specific event
    """
    serializer_class = EventDetailSerializer
    permission_classes = [permissions.AllowAny]
    queryset = Event.objects.filter(is_active=True).select_related('created_by')


class EventCreateView(generics.CreateAPIView):
    """
    Create a new event (authenticated users)
    """
    serializer_class = EventCreateUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class EventUpdateView(generics.UpdateAPIView):
    """
    Update an event (admin only)
    """
    serializer_class = EventCreateUpdateSerializer
    permission_classes = [permissions.IsAdminUser]
    queryset = Event.objects.all()


class EventDeleteView(generics.DestroyAPIView):
    """
    Delete an event (admin only)
    """
    permission_classes = [permissions.IsAdminUser]
    queryset = Event.objects.all()
    
    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.is_active = False  # Soft delete
        instance.save()
        return Response(status=status.HTTP_204_NO_CONTENT)


class EventAttendeesView(generics.RetrieveAPIView):
    """
    Get attendees for a specific event
    """
    serializer_class = EventAttendeesSerializer
    permission_classes = [permissions.AllowAny]
    queryset = Event.objects.filter(is_active=True)


class RSVPCreateUpdateView(APIView):
    """
    Create or update RSVP for an event
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, event_id):
        try:
            event = Event.objects.get(id=event_id, is_active=True)
        except Event.DoesNotExist:
            return Response({
                'error': 'Event not found'
            }, status=status.HTTP_404_NOT_FOUND)
        
        # Check if user can RSVP
        if not event.can_rsvp(request.user):
            return Response({
                'error': 'Cannot RSVP to this event'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        serializer = RSVPCreateUpdateSerializer(data=request.data)
        if serializer.is_valid():
            try:
                rsvp = RSVP.create_or_update_rsvp(
                    user=request.user,
                    event=event,
                    status=serializer.validated_data['status'],
                    comment=serializer.validated_data.get('comment', '')
                )
                
                return Response({
                    'message': 'RSVP updated successfully',
                    'rsvp': RSVPSerializer(rsvp).data
                }, status=status.HTTP_200_OK)
                
            except ValueError as e:
                return Response({
                    'error': str(e)
                }, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class RSVPDeleteView(APIView):
    """
    Delete RSVP for an event
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def delete(self, request, event_id):
        try:
            event = Event.objects.get(id=event_id, is_active=True)
        except Event.DoesNotExist:
            return Response({
                'error': 'Event not found'
            }, status=status.HTTP_404_NOT_FOUND)
        
        try:
            rsvp = RSVP.objects.get(user=request.user, event=event)
            rsvp.delete()
            
            return Response({
                'message': 'RSVP deleted successfully'
            }, status=status.HTTP_200_OK)
            
        except RSVP.DoesNotExist:
            return Response({
                'error': 'RSVP not found'
            }, status=status.HTTP_404_NOT_FOUND)


class UserEventsView(generics.ListAPIView):
    """
    Get events for the logged-in user (created and RSVPed)
    """
    serializer_class = UserEventsSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        event_type = self.request.query_params.get('type', 'all')
        
        if event_type == 'created':
            return Event.objects.filter(created_by=user, is_active=True)
        elif event_type == 'rsvped':
            # Get events where user has RSVPed
            rsvped_event_ids = RSVP.objects.filter(user=user).values_list('event_id', flat=True)
            return Event.objects.filter(id__in=rsvped_event_ids, is_active=True)
        else:
            # Get both created and RSVPed events
            created_events = Event.objects.filter(created_by=user, is_active=True)
            rsvped_event_ids = RSVP.objects.filter(user=user).values_list('event_id', flat=True)
            rsvped_events = Event.objects.filter(id__in=rsvped_event_ids, is_active=True)
            return (created_events | rsvped_events).distinct()


class EventStatsView(APIView):
    """
    Get event statistics (admin only)
    """
    permission_classes = [permissions.IsAdminUser]
    
    def get(self, request):
        # Basic event counts
        total_events = Event.objects.filter(is_active=True).count()
        upcoming_events = Event.objects.filter(is_active=True, date__gt=timezone.now()).count()
        past_events = Event.objects.filter(is_active=True, date__lt=timezone.now()).count()
        
        # Events by category
        events_by_category = Event.objects.filter(is_active=True).values('category').annotate(
            count=Count('id')
        ).order_by('category')
        category_dict = {item['category']: item['count'] for item in events_by_category}
        
        # RSVP statistics
        total_rsvps = RSVP.objects.count()
        rsvps_by_status = RSVP.objects.values('status').annotate(
            count=Count('id')
        ).order_by('status')
        status_dict = {item['status']: item['count'] for item in rsvps_by_status}
        
        stats_data = {
            'total_events': total_events,
            'upcoming_events': upcoming_events,
            'past_events': past_events,
            'events_by_category': category_dict,
            'total_rsvps': total_rsvps,
            'rsvps_by_status': status_dict
        }
        
        serializer = EventStatsSerializer(stats_data)
        return Response(serializer.data)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def event_categories(request):
    """
    Get available event categories
    """
    categories = [
        {'value': choice[0], 'label': choice[1]}
        for choice in Event._meta.get_field('category').choices
    ]
    
    return Response({
        'categories': categories
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_rsvp_status(request, event_id):
    """
    Get user's RSVP status for a specific event
    """
    try:
        event = Event.objects.get(id=event_id, is_active=True)
    except Event.DoesNotExist:
        return Response({
            'error': 'Event not found'
        }, status=status.HTTP_404_NOT_FOUND)
    
    rsvp = RSVP.get_user_rsvp(request.user, event)
    
    if rsvp:
        return Response({
            'rsvp': RSVPSerializer(rsvp).data,
            'can_rsvp': event.can_rsvp(request.user)
        })
    else:
        return Response({
            'rsvp': None,
            'can_rsvp': event.can_rsvp(request.user)
        })
