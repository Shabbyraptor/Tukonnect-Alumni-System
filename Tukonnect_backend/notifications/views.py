from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Count, Q
from django.contrib.auth import get_user_model
from .models import Notification
from .serializers import (
    NotificationSerializer,
    NotificationCreateSerializer,
    NotificationUpdateSerializer,
    NotificationListSerializer,
    NotificationStatsSerializer,
    MarkAllAsReadSerializer
)

User = get_user_model()


class NotificationListView(generics.ListAPIView):
    """
    List notifications for the logged-in user
    """
    serializer_class = NotificationListSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        # Filter by read status
        is_read = self.request.query_params.get('is_read', None)
        if is_read is not None:
            is_read_bool = is_read.lower() == 'true'
            return Notification.objects.filter(user=user, is_read=is_read_bool)
        
        # Filter by type
        notification_type = self.request.query_params.get('type', None)
        if notification_type:
            return Notification.objects.filter(user=user, type=notification_type)
        
        # Return all notifications for the user
        return Notification.objects.filter(user=user)


class NotificationDetailView(generics.RetrieveUpdateAPIView):
    """
    Retrieve and update a specific notification
    """
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)
    
    def update(self, request, *args, **kwargs):
        """Override update to automatically mark as read when accessed"""
        instance = self.get_object()
        
        # If user is accessing the notification, mark it as read
        if not instance.is_read:
            instance.mark_as_read()
        
        return Response(NotificationSerializer(instance).data)


class NotificationCreateView(generics.CreateAPIView):
    """
    Create notifications (admin/system use)
    """
    serializer_class = NotificationCreateSerializer
    permission_classes = [permissions.IsAdminUser]
    
    def perform_create(self, serializer):
        serializer.save()


class NotificationMarkAsReadView(APIView):
    """
    Mark a specific notification as read
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, notification_id):
        try:
            notification = Notification.objects.get(
                id=notification_id,
                user=request.user
            )
            notification.mark_as_read()
            
            return Response({
                'message': 'Notification marked as read',
                'notification': NotificationSerializer(notification).data
            }, status=status.HTTP_200_OK)
            
        except Notification.DoesNotExist:
            return Response({
                'error': 'Notification not found'
            }, status=status.HTTP_404_NOT_FOUND)


class NotificationMarkAllAsReadView(APIView):
    """
    Mark all notifications as read for the logged-in user
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        serializer = MarkAllAsReadSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            count = Notification.mark_all_as_read(request.user)
            
            return Response({
                'message': f'{count} notifications marked as read',
                'marked_count': count
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class NotificationStatsView(APIView):
    """
    Get notification statistics for the logged-in user
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        user = request.user
        
        # Get basic counts
        total_notifications = Notification.objects.filter(user=user).count()
        unread_count = Notification.get_unread_count(user)
        read_count = total_notifications - unread_count
        
        # Get notifications by type
        notifications_by_type = Notification.objects.filter(user=user).values('type').annotate(
            count=Count('id')
        ).order_by('type')
        
        type_dict = {item['type']: item['count'] for item in notifications_by_type}
        
        stats_data = {
            'total_notifications': total_notifications,
            'unread_count': unread_count,
            'read_count': read_count,
            'notifications_by_type': type_dict
        }
        
        serializer = NotificationStatsSerializer(stats_data)
        return Response(serializer.data)


class NotificationBulkCreateView(APIView):
    """
    Create notifications for multiple users (admin/system use)
    """
    permission_classes = [permissions.IsAdminUser]
    
    def post(self, request):
        data = request.data
        
        # Validate required fields
        required_fields = ['title', 'message', 'type']
        for field in required_fields:
            if field not in data:
                return Response({
                    'error': f'Missing required field: {field}'
                }, status=status.HTTP_400_BAD_REQUEST)
        
        # Get users to notify
        user_ids = data.get('user_ids', [])
        if not user_ids:
            return Response({
                'error': 'No user IDs provided'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Validate users exist
        users = User.objects.filter(id__in=user_ids, is_active=True)
        if not users.exists():
            return Response({
                'error': 'No valid users found'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Create notifications
        notifications = []
        for user in users:
            notification = Notification.create_notification(
                user=user,
                title=data['title'],
                message=data['message'],
                notification_type=data['type'],
                action_url=data.get('action_url'),
                metadata=data.get('metadata', {})
            )
            notifications.append(notification)
        
        return Response({
            'message': f'{len(notifications)} notifications created successfully',
            'notifications_created': len(notifications)
        }, status=status.HTTP_201_CREATED)


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def delete_notification(request, notification_id):
    """
    Delete a specific notification
    """
    try:
        notification = Notification.objects.get(
            id=notification_id,
            user=request.user
        )
        notification.delete()
        
        return Response({
            'message': 'Notification deleted successfully'
        }, status=status.HTTP_200_OK)
        
    except Notification.DoesNotExist:
        return Response({
            'error': 'Notification not found'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def delete_all_notifications(request):
    """
    Delete all notifications for the logged-in user
    """
    user = request.user
    count = Notification.objects.filter(user=user).count()
    
    if count == 0:
        return Response({
            'message': 'No notifications to delete'
        }, status=status.HTTP_200_OK)
    
    Notification.objects.filter(user=user).delete()
    
    return Response({
        'message': f'{count} notifications deleted successfully',
        'deleted_count': count
    }, status=status.HTTP_200_OK)
