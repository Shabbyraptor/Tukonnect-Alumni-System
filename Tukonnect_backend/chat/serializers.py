from rest_framework import serializers
from django.utils import timezone
from .models import ChatRoom, Message


class ChatRoomListSerializer(serializers.ModelSerializer):
    """
    Serializer for chat room list display
    """
    created_by_name = serializers.CharField(source='created_by.full_name', read_only=True)
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    last_message_by_name = serializers.CharField(source='last_message_by.full_name', read_only=True)
    last_message_by_username = serializers.CharField(source='last_message_by.username', read_only=True)
    room_type_display = serializers.CharField(source='get_room_type_display', read_only=True)
    participants_count = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()
    
    class Meta:
        model = ChatRoom
        fields = [
            'id', 'name', 'description', 'room_type', 'room_type_display',
            'created_by', 'created_by_name', 'created_by_username',
            'is_private', 'max_participants', 'participants_count',
            'last_message_at', 'last_message_by', 'last_message_by_name', 'last_message_by_username',
            'message_count', 'unread_count', 'created_at', 'updated_at'
        ]
    
    def get_participants_count(self, obj):
        """Get the number of participants"""
        return obj.get_participants_count()
    
    def get_unread_count(self, obj):
        """Get unread message count for current user"""
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return Message.get_unread_count(request.user, obj)
        return 0


class ChatRoomDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for detailed chat room view
    """
    created_by_name = serializers.CharField(source='created_by.full_name', read_only=True)
    created_by_username = serializers.CharField(source='created_by.username', read_only=True)
    created_by_role = serializers.CharField(source='created_by.role', read_only=True)
    last_message_by_name = serializers.CharField(source='last_message_by.full_name', read_only=True)
    last_message_by_username = serializers.CharField(source='last_message_by.username', read_only=True)
    room_type_display = serializers.CharField(source='get_room_type_display', read_only=True)
    participants = serializers.SerializerMethodField()
    participants_count = serializers.SerializerMethodField()
    
    class Meta:
        model = ChatRoom
        fields = [
            'id', 'name', 'description', 'room_type', 'room_type_display',
            'created_by', 'created_by_name', 'created_by_username', 'created_by_role',
            'participants', 'participants_count', 'is_private', 'max_participants',
            'last_message_at', 'last_message_by', 'last_message_by_name', 'last_message_by_username',
            'message_count', 'created_at', 'updated_at'
        ]
    
    def get_participants(self, obj):
        """Get participants list"""
        from users.serializers import UserProfileSerializer
        return UserProfileSerializer(obj.participants.all(), many=True, context=self.context).data
    
    def get_participants_count(self, obj):
        """Get the number of participants"""
        return obj.get_participants_count()


class ChatRoomCreateUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating and updating chat rooms
    """
    participant_ids = serializers.ListField(
        child=serializers.IntegerField(),
        required=False,
        allow_empty=True,
        help_text='List of participant user IDs'
    )
    
    class Meta:
        model = ChatRoom
        fields = [
            'name', 'description', 'room_type', 'is_private', 'max_participants', 'participant_ids'
        ]
    
    def validate_name(self, value):
        """Validate name is not empty"""
        if not value.strip():
            raise serializers.ValidationError("Room name cannot be empty")
        return value
    
    def validate_max_participants(self, value):
        """Validate max participants is positive"""
        if value is not None and value <= 0:
            raise serializers.ValidationError("Max participants must be positive")
        return value
    
    def create(self, validated_data):
        """Create chat room with participants"""
        participant_ids = validated_data.pop('participant_ids', [])
        room = ChatRoom.objects.create(**validated_data)
        
        # Add creator as participant
        room.participants.add(self.context['request'].user)
        
        # Add other participants
        if participant_ids:
            from django.contrib.auth import get_user_model
            User = get_user_model()
            participants = User.objects.filter(id__in=participant_ids)
            room.participants.add(*participants)
        
        return room
    
    def update(self, instance, validated_data):
        """Update chat room with participants"""
        participant_ids = validated_data.pop('participant_ids', None)
        
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        
        instance.save()
        
        # Update participants if provided
        if participant_ids is not None:
            from django.contrib.auth import get_user_model
            User = get_user_model()
            participants = User.objects.filter(id__in=participant_ids)
            instance.participants.set(participants)
        
        return instance


class MessageListSerializer(serializers.ModelSerializer):
    """
    Serializer for message list display
    """
    sender_name = serializers.CharField(source='sender.full_name', read_only=True)
    sender_username = serializers.CharField(source='sender.username', read_only=True)
    sender_role = serializers.CharField(source='sender.role', read_only=True)
    message_type_display = serializers.CharField(source='get_message_type_display', read_only=True)
    reply_to_content = serializers.CharField(source='reply_to.content', read_only=True)
    reply_to_sender = serializers.CharField(source='reply_to.sender.username', read_only=True)
    is_read = serializers.SerializerMethodField()
    
    class Meta:
        model = Message
        fields = [
            'id', 'chatroom', 'sender', 'sender_name', 'sender_username', 'sender_role',
            'content', 'message_type', 'message_type_display', 'is_edited', 'edited_at',
            'reply_to', 'reply_to_content', 'reply_to_sender', 'attachment',
            'is_read', 'timestamp'
        ]
    
    def get_is_read(self, obj):
        """Check if message is read by current user"""
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.is_read_by(request.user)
        return False


class MessageDetailSerializer(serializers.ModelSerializer):
    """
    Serializer for detailed message view
    """
    sender_name = serializers.CharField(source='sender.full_name', read_only=True)
    sender_username = serializers.CharField(source='sender.username', read_only=True)
    sender_role = serializers.CharField(source='sender.role', read_only=True)
    sender_faculty = serializers.CharField(source='sender.faculty', read_only=True)
    sender_industry = serializers.CharField(source='sender.industry', read_only=True)
    message_type_display = serializers.CharField(source='get_message_type_display', read_only=True)
    reply_to_content = serializers.CharField(source='reply_to.content', read_only=True)
    reply_to_sender = serializers.CharField(source='reply_to.sender.username', read_only=True)
    read_by_users = serializers.SerializerMethodField()
    is_read = serializers.SerializerMethodField()
    
    class Meta:
        model = Message
        fields = [
            'id', 'chatroom', 'sender', 'sender_name', 'sender_username', 'sender_role',
            'sender_faculty', 'sender_industry', 'content', 'message_type', 'message_type_display',
            'is_edited', 'edited_at', 'is_deleted', 'deleted_at', 'reply_to',
            'reply_to_content', 'reply_to_sender', 'attachment', 'read_by_users',
            'is_read', 'timestamp'
        ]
    
    def get_read_by_users(self, obj):
        """Get users who have read this message"""
        from users.serializers import UserProfileSerializer
        return UserProfileSerializer(obj.read_by.all(), many=True, context=self.context).data
    
    def get_is_read(self, obj):
        """Check if message is read by current user"""
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.is_read_by(request.user)
        return False


class MessageCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating messages
    """
    class Meta:
        model = Message
        fields = ['chatroom', 'content', 'message_type', 'reply_to', 'attachment']
    
    def validate_content(self, value):
        """Validate content is not empty"""
        if not value.strip():
            raise serializers.ValidationError("Message content cannot be empty")
        return value
    
    def validate_chatroom(self, value):
        """Validate user is a participant in the chatroom"""
        request = self.context.get('request')
        if request and not value.is_participant(request.user):
            raise serializers.ValidationError("You are not a participant in this chat room")
        return value
    
    def validate_reply_to(self, value):
        """Validate reply_to message belongs to the same chatroom"""
        chatroom = self.initial_data.get('chatroom')
        if value and value.chatroom != chatroom:
            raise serializers.ValidationError("Reply must be to a message in the same chat room")
        return value


class MessageUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating messages
    """
    class Meta:
        model = Message
        fields = ['content']
    
    def validate_content(self, value):
        """Validate content is not empty"""
        if not value.strip():
            raise serializers.ValidationError("Message content cannot be empty")
        return value


class ChatStatsSerializer(serializers.Serializer):
    """
    Serializer for chat statistics
    """
    total_rooms = serializers.IntegerField()
    active_rooms = serializers.IntegerField()
    total_messages = serializers.IntegerField()
    rooms_by_type = serializers.DictField()
    messages_by_type = serializers.DictField()
    most_active_users = serializers.DictField()


class UserChatSummarySerializer(serializers.Serializer):
    """
    Serializer for user's chat summary
    """
    rooms_created = serializers.IntegerField()
    total_messages = serializers.IntegerField()
    unread_messages = serializers.IntegerField()
    recent_activity = serializers.DictField()


class DirectMessageCreateSerializer(serializers.Serializer):
    """
    Serializer for creating direct messages
    """
    user_id = serializers.IntegerField(help_text='ID of the user to start direct message with')
    
    def validate_user_id(self, value):
        """Validate user exists and is not the current user"""
        request = self.context.get('request')
        if request and value == request.user.id:
            raise serializers.ValidationError("Cannot start direct message with yourself")
        
        from django.contrib.auth import get_user_model
        User = get_user_model()
        try:
            User.objects.get(id=value)
        except User.DoesNotExist:
            raise serializers.ValidationError("User does not exist")
        
        return value
