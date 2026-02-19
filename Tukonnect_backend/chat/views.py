from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Count, Q
from django.utils import timezone
from .models import ChatRoom, Message
from .serializers import (
    ChatRoomListSerializer,
    ChatRoomDetailSerializer,
    ChatRoomCreateUpdateSerializer,
    MessageListSerializer,
    MessageDetailSerializer,
    MessageCreateSerializer,
    MessageUpdateSerializer,
    ChatStatsSerializer,
    UserChatSummarySerializer,
    DirectMessageCreateSerializer
)


class ChatRoomListView(generics.ListAPIView):
    """
    List chat rooms for the logged-in user
    """
    serializer_class = ChatRoomListSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        room_type = self.request.query_params.get('type', 'all')
        
        queryset = ChatRoom.get_user_rooms(user).select_related('created_by', 'last_message_by')
        
        if room_type == 'direct':
            queryset = queryset.filter(room_type='direct')
        elif room_type == 'group':
            queryset = queryset.filter(room_type='group')
        elif room_type == 'public':
            queryset = queryset.filter(room_type='public')
        
        return queryset


class ChatRoomDetailView(generics.RetrieveAPIView):
    """
    Retrieve a specific chat room
    """
    serializer_class = ChatRoomDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        return ChatRoom.objects.filter(
            participants=user,
            is_active=True
        ).select_related('created_by', 'last_message_by').prefetch_related('participants')


class ChatRoomCreateView(generics.CreateAPIView):
    """
    Create a new chat room
    """
    serializer_class = ChatRoomCreateUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class ChatRoomUpdateView(generics.UpdateAPIView):
    """
    Update a chat room (room creator or admin only)
    """
    serializer_class = ChatRoomCreateUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return ChatRoom.objects.all()
        return ChatRoom.objects.filter(created_by=user)


class ChatRoomDeleteView(generics.DestroyAPIView):
    """
    Delete a chat room (room creator or admin only)
    """
    serializer_class = ChatRoomDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return ChatRoom.objects.all()
        return ChatRoom.objects.filter(created_by=user)


class MessageListView(generics.ListAPIView):
    """
    List messages for a specific chat room
    """
    serializer_class = MessageListSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        room_id = self.kwargs.get('room_id')
        if room_id:
            # Get messages for specific room
            try:
                room = ChatRoom.objects.get(id=room_id, participants=self.request.user)
                return Message.get_room_messages(room).select_related('sender', 'reply_to')
            except ChatRoom.DoesNotExist:
                return Message.objects.none()
        else:
            # List all messages with filtering
            queryset = Message.objects.filter(
                chatroom__participants=self.request.user,
                is_deleted=False
            ).select_related('sender', 'chatroom', 'reply_to')
            
            # Apply filters
            message_type = self.request.query_params.get('type', None)
            sender = self.request.query_params.get('sender', None)
            date_from = self.request.query_params.get('date_from', None)
            date_to = self.request.query_params.get('date_to', None)
            
            if message_type:
                queryset = queryset.filter(message_type=message_type)
            
            if sender:
                queryset = queryset.filter(sender_id=sender)
            
            if date_from:
                queryset = queryset.filter(timestamp__gte=date_from)
            
            if date_to:
                queryset = queryset.filter(timestamp__lte=date_to)
            
            return queryset.order_by('-timestamp')


class MessageDetailView(generics.RetrieveAPIView):
    """
    Retrieve a specific message
    """
    serializer_class = MessageDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Message.objects.filter(
            chatroom__participants=self.request.user,
            is_deleted=False
        ).select_related('sender', 'chatroom', 'reply_to').prefetch_related('read_by')


class MessageCreateView(generics.CreateAPIView):
    """
    Create a new message
    """
    serializer_class = MessageCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        serializer.save(sender=self.request.user)
    
    def create(self, request, *args, **kwargs):
        """Override create to return full message data"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        
        # Return the created message with full details
        from .serializers import MessageListSerializer
        response_serializer = MessageListSerializer(serializer.instance, context={'request': request})
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)


class MessageUpdateView(generics.UpdateAPIView):
    """
    Update a message (message sender or admin only)
    """
    serializer_class = MessageUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Message.objects.filter(is_deleted=False)
        return Message.objects.filter(sender=user, is_deleted=False)


class MessageDeleteView(generics.DestroyAPIView):
    """
    Delete a message (message sender or admin only)
    """
    serializer_class = MessageDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Message.objects.all()
        return Message.objects.filter(sender=user)
    
    def perform_destroy(self, instance):
        """Soft delete the message"""
        instance.soft_delete()


class ChatStatsView(APIView):
    """
    Get chat statistics (admin only)
    """
    permission_classes = [permissions.IsAdminUser]
    
    def get(self, request):
        # Room statistics
        total_rooms = ChatRoom.objects.count()
        active_rooms = ChatRoom.objects.filter(is_active=True).count()
        total_messages = Message.objects.count()
        
        # Rooms by type
        rooms_by_type = ChatRoom.objects.values('room_type').annotate(
            count=Count('id')
        ).order_by('room_type')
        room_type_dict = {item['room_type']: item['count'] for item in rooms_by_type}
        
        # Messages by type
        messages_by_type = Message.objects.values('message_type').annotate(
            count=Count('id')
        ).order_by('message_type')
        message_type_dict = {item['message_type']: item['count'] for item in messages_by_type}
        
        # Most active users (by message count)
        most_active_users = Message.objects.values('sender__username').annotate(
            count=Count('id')
        ).order_by('-count')[:10]
        active_users_dict = {item['sender__username']: item['count'] for item in most_active_users}
        
        stats_data = {
            'total_rooms': total_rooms,
            'active_rooms': active_rooms,
            'total_messages': total_messages,
            'rooms_by_type': room_type_dict,
            'messages_by_type': message_type_dict,
            'most_active_users': active_users_dict
        }
        
        serializer = ChatStatsSerializer(stats_data)
        return Response(serializer.data)


class UserChatSummaryView(APIView):
    """
    Get user's chat summary
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        user = request.user
        
        # User's chat activity
        rooms_created = ChatRoom.objects.filter(created_by=user).count()
        total_messages = Message.objects.filter(sender=user).count()
        unread_messages = Message.get_unread_count(user)
        
        # Recent activity (last 7 days)
        recent_rooms = ChatRoom.objects.filter(
            created_by=user,
            created_at__gte=timezone.now() - timezone.timedelta(days=7)
        ).count()
        
        recent_messages = Message.objects.filter(
            sender=user,
            timestamp__gte=timezone.now() - timezone.timedelta(days=7)
        ).count()
        
        summary_data = {
            'rooms_created': rooms_created,
            'total_messages': total_messages,
            'unread_messages': unread_messages,
            'recent_activity': {
                'recent_rooms': recent_rooms,
                'recent_messages': recent_messages
            }
        }
        
        serializer = UserChatSummarySerializer(summary_data)
        return Response(serializer.data)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def create_direct_message(request):
    """
    Create or get direct message room with another user
    """
    serializer = DirectMessageCreateSerializer(data=request.data, context={'request': request})
    if serializer.is_valid():
        user_id = serializer.validated_data['user_id']
        
        from django.contrib.auth import get_user_model
        User = get_user_model()
        other_user = User.objects.get(id=user_id)
        
        # Get or create direct message room
        room = ChatRoom.get_direct_message_room(request.user, other_user)
        
        return Response({
            'message': 'Direct message room created/retrieved successfully',
            'room': ChatRoomDetailSerializer(room, context={'request': request}).data
        }, status=status.HTTP_200_OK)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def add_participant(request, room_id):
    """
    Add participant to chat room
    """
    try:
        room = ChatRoom.objects.get(id=room_id)
    except ChatRoom.DoesNotExist:
        return Response({
            'error': 'Chat room not found'
        }, status=status.HTTP_404_NOT_FOUND)
    
    # Check if user can add participants
    if room.created_by != request.user and request.user.role != 'admin':
        return Response({
            'error': 'You do not have permission to add participants'
        }, status=status.HTTP_403_FORBIDDEN)
    
    user_id = request.data.get('user_id')
    if not user_id:
        return Response({
            'error': 'user_id is required'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        from django.contrib.auth import get_user_model
        User = get_user_model()
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({
            'error': 'User not found'
        }, status=status.HTTP_404_NOT_FOUND)
    
    try:
        room.add_participant(user)
        return Response({
            'message': 'Participant added successfully'
        }, status=status.HTTP_200_OK)
    except ValueError as e:
        return Response({
            'error': str(e)
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def remove_participant(request, room_id):
    """
    Remove participant from chat room
    """
    try:
        room = ChatRoom.objects.get(id=room_id)
    except ChatRoom.DoesNotExist:
        return Response({
            'error': 'Chat room not found'
        }, status=status.HTTP_404_NOT_FOUND)
    
    # Check if user can remove participants
    if room.created_by != request.user and request.user.role != 'admin':
        return Response({
            'error': 'You do not have permission to remove participants'
        }, status=status.HTTP_403_FORBIDDEN)
    
    user_id = request.data.get('user_id')
    if not user_id:
        return Response({
            'error': 'user_id is required'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        from django.contrib.auth import get_user_model
        User = get_user_model()
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({
            'error': 'User not found'
        }, status=status.HTTP_404_NOT_FOUND)
    
    if room.remove_participant(user):
        return Response({
            'message': 'Participant removed successfully'
        }, status=status.HTTP_200_OK)
    else:
        return Response({
            'error': 'User is not a participant in this room'
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def mark_messages_as_read(request, room_id):
    """
    Mark all messages in a room as read for the current user
    """
    try:
        room = ChatRoom.objects.get(id=room_id, participants=request.user)
    except ChatRoom.DoesNotExist:
        return Response({
            'error': 'Chat room not found or you are not a participant'
        }, status=status.HTTP_404_NOT_FOUND)
    
    # Mark all unread messages as read
    unread_messages = Message.objects.filter(
        chatroom=room,
        is_deleted=False
    ).exclude(read_by=request.user)
    
    for message in unread_messages:
        message.mark_as_read(request.user)
    
    return Response({
        'message': f'{unread_messages.count()} messages marked as read'
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def room_types(request):
    """
    Get available room types
    """
    room_types = [{'value': choice[0], 'label': choice[1]} for choice in ChatRoom.ROOM_TYPE_CHOICES]
    message_types = [{'value': choice[0], 'label': choice[1]} for choice in Message.MESSAGE_TYPE_CHOICES]
    
    return Response({
        'room_types': room_types,
        'message_types': message_types
    })
