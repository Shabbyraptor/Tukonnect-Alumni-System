from rest_framework import serializers
from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    """
    Serializer for notification display
    """
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    
    class Meta:
        model = Notification
        fields = [
            'id', 'title', 'message', 'type', 'type_display',
            'is_read', 'created_at', 'action_url', 'metadata'
        ]
        read_only_fields = ['id', 'created_at', 'type_display']


class NotificationCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating notifications (admin/system use)
    """
    class Meta:
        model = Notification
        fields = [
            'user', 'title', 'message', 'type',
            'action_url', 'metadata'
        ]
    
    def validate_user(self, value):
        """Validate that user exists and is active"""
        if not value.is_active:
            raise serializers.ValidationError("Cannot send notification to inactive user")
        return value


class NotificationUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating notification (mark as read)
    """
    class Meta:
        model = Notification
        fields = ['is_read']


class NotificationListSerializer(serializers.ModelSerializer):
    """
    Serializer for notification list with summary information
    """
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    
    class Meta:
        model = Notification
        fields = [
            'id', 'title', 'type', 'type_display',
            'is_read', 'created_at', 'action_url'
        ]


class NotificationStatsSerializer(serializers.Serializer):
    """
    Serializer for notification statistics
    """
    total_notifications = serializers.IntegerField()
    unread_count = serializers.IntegerField()
    read_count = serializers.IntegerField()
    notifications_by_type = serializers.DictField()


class MarkAllAsReadSerializer(serializers.Serializer):
    """
    Serializer for marking all notifications as read
    """
    def validate(self, attrs):
        """Validate that user has notifications to mark as read"""
        user = self.context['request'].user
        unread_count = Notification.get_unread_count(user)
        if unread_count == 0:
            raise serializers.ValidationError("No unread notifications to mark as read")
        return attrs
