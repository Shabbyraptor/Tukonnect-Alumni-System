from rest_framework import serializers
from django.utils import timezone
from .models import Event, RSVP


class EventListSerializer(serializers.ModelSerializer):
    """
    Serializer for event list display
    """
    created_by_name = serializers.CharField(source='created_by.full_name', read_only=True)
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    attendees_count = serializers.ReadOnlyField()
    going_count = serializers.ReadOnlyField()
    maybe_count = serializers.ReadOnlyField()
    is_past = serializers.ReadOnlyField()
    is_upcoming = serializers.ReadOnlyField()
    is_full = serializers.SerializerMethodField()
    user_rsvp_status = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Event
        fields = [
            'id', 'title', 'description', 'date', 'location',
            'created_by', 'created_by_name', 'created_by_username',
            'max_attendees', 'is_active', 'created_at', 'updated_at',
            'category', 'category_display', 'attendees_count',
            'going_count', 'maybe_count', 'is_past', 'is_upcoming',
            'is_full', 'user_rsvp_status', 'image', 'image_url'
        ]
    
    def get_is_full(self, obj):
        """Check if event is at capacity"""
        return obj.is_full()
    
    def get_user_rsvp_status(self, obj):
        """Get current user's RSVP status for this event"""
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            rsvp = RSVP.get_user_rsvp(request.user, obj)
            return rsvp.status if rsvp else None
        return None
    
    def get_image_url(self, obj):
        """Get the full URL for event image"""
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return None


class EventDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for detailed event view
    """
    created_by_name = serializers.CharField(source='created_by.full_name', read_only=True)
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    created_by_role = serializers.CharField(source='created_by.role', read_only=True)
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    attendees_count = serializers.ReadOnlyField()
    going_count = serializers.ReadOnlyField()
    maybe_count = serializers.ReadOnlyField()
    not_going_count = serializers.ReadOnlyField()
    is_past = serializers.ReadOnlyField()
    is_upcoming = serializers.ReadOnlyField()
    is_full = serializers.SerializerMethodField()
    can_rsvp = serializers.SerializerMethodField()
    user_rsvp = serializers.SerializerMethodField()
    image_url = serializers.SerializerMethodField()
    
    class Meta:
        model = Event
        fields = [
            'id', 'title', 'description', 'date', 'location',
            'created_by', 'created_by_name', 'created_by_username', 'created_by_role',
            'max_attendees', 'is_active', 'created_at', 'updated_at',
            'category', 'category_display', 'attendees_count',
            'going_count', 'maybe_count', 'not_going_count',
            'is_past', 'is_upcoming', 'is_full', 'can_rsvp',
            'user_rsvp', 'image', 'image_url'
        ]
    
    def get_is_full(self, obj):
        """Check if event is at capacity"""
        return obj.is_full()
    
    def get_can_rsvp(self, obj):
        """Check if current user can RSVP to this event"""
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.can_rsvp(request.user)
        return False
    
    def get_user_rsvp(self, obj):
        """Get current user's RSVP for this event"""
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            rsvp = RSVP.get_user_rsvp(request.user, obj)
            if rsvp:
                return RSVPSerializer(rsvp).data
        return None
    
    def get_image_url(self, obj):
        """Get the full URL for event image"""
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return None


class EventCreateUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating and updating events (admin only)
    """
    class Meta:
        model = Event
        fields = [
            'id', 'title', 'description', 'date', 'location',
            'max_attendees', 'is_active', 'category', 'image'
        ]
    
    def validate_date(self, value):
        """Validate event date"""
        if value < timezone.now():
            raise serializers.ValidationError("Event date cannot be in the past")
        return value
    
    def validate_max_attendees(self, value):
        """Validate max attendees"""
        if value is not None and value <= 0:
            raise serializers.ValidationError("Max attendees must be a positive number")
        return value


class RSVPSerializer(serializers.ModelSerializer):
    """
    Serializer for RSVP display
    """
    user_name = serializers.CharField(source='user.full_name', read_only=True)
    user_username = serializers.CharField(source='user.username', read_only=True)
    user_role = serializers.CharField(source='user.role', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    
    class Meta:
        model = RSVP
        fields = [
            'id', 'user', 'user_name', 'user_username', 'user_role',
            'event', 'status', 'status_display', 'comment',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'user', 'event', 'created_at', 'updated_at']


class RSVPCreateUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating and updating RSVPs
    """
    class Meta:
        model = RSVP
        fields = ['status', 'comment']
    
    def validate_status(self, value):
        """Validate RSVP status"""
        valid_statuses = ['going', 'maybe', 'not_going']
        if value not in valid_statuses:
            raise serializers.ValidationError(f"Status must be one of: {', '.join(valid_statuses)}")
        return value


class EventAttendeesSerializer(serializers.ModelSerializer):
    """
    Serializer for event attendees list
    """
    attendees = serializers.SerializerMethodField()
    going_attendees = serializers.SerializerMethodField()
    maybe_attendees = serializers.SerializerMethodField()
    not_going_attendees = serializers.SerializerMethodField()
    
    class Meta:
        model = Event
        fields = [
            'id', 'title', 'date', 'attendees_count',
            'going_count', 'maybe_count', 'not_going_count',
            'attendees', 'going_attendees', 'maybe_attendees', 'not_going_attendees'
        ]
    
    def get_attendees(self, obj):
        """Get all attendees (going + maybe)"""
        attendees = obj.get_attendees()
        return RSVPSerializer(attendees, many=True).data
    
    def get_going_attendees(self, obj):
        """Get attendees who are going"""
        going_attendees = obj.get_going_attendees()
        return RSVPSerializer(going_attendees, many=True).data
    
    def get_maybe_attendees(self, obj):
        """Get attendees who are maybe going"""
        maybe_attendees = obj.get_maybe_attendees()
        return RSVPSerializer(maybe_attendees, many=True).data
    
    def get_not_going_attendees(self, obj):
        """Get attendees who are not going"""
        not_going_attendees = obj.rsvps.filter(status='not_going').select_related('user')
        return RSVPSerializer(not_going_attendees, many=True).data


class UserEventsSerializer(serializers.ModelSerializer):
    """
    Serializer for user's events (created and RSVPed)
    """
    rsvp_status = serializers.SerializerMethodField()
    attendees_count = serializers.ReadOnlyField()
    is_past = serializers.ReadOnlyField()
    is_upcoming = serializers.ReadOnlyField()
    
    class Meta:
        model = Event
        fields = [
            'id', 'title', 'description', 'date', 'location',
            'category', 'attendees_count', 'is_past', 'is_upcoming',
            'rsvp_status', 'created_at'
        ]
    
    def get_rsvp_status(self, obj):
        """Get user's RSVP status for this event"""
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            rsvp = RSVP.get_user_rsvp(request.user, obj)
            return rsvp.status if rsvp else None
        return None


class EventStatsSerializer(serializers.Serializer):
    """
    Serializer for event statistics
    """
    total_events = serializers.IntegerField()
    upcoming_events = serializers.IntegerField()
    past_events = serializers.IntegerField()
    events_by_category = serializers.DictField()
    total_rsvps = serializers.IntegerField()
    rsvps_by_status = serializers.DictField()
