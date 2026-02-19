from django.db import models
from django.conf import settings
from django.utils import timezone
import uuid


class ChatRoom(models.Model):
    """
    Model for chat rooms
    """
    ROOM_TYPE_CHOICES = [
        ('direct', 'Direct Message'),
        ('group', 'Group Chat'),
        ('public', 'Public Room'),
    ]
    
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
        help_text='Unique identifier for the chat room'
    )
    
    name = models.CharField(
        max_length=200,
        help_text='Chat room name'
    )
    
    participants = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        related_name='chat_rooms',
        help_text='Users participating in this chat room'
    )
    
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='created_chat_rooms',
        help_text='User who created the chat room'
    )
    
    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text='When the chat room was created'
    )
    
    updated_at = models.DateTimeField(
        auto_now=True,
        help_text='When the chat room was last updated'
    )
    
    # Additional fields for enhanced functionality
    description = models.TextField(
        blank=True,
        help_text='Chat room description'
    )
    
    room_type = models.CharField(
        max_length=20,
        choices=ROOM_TYPE_CHOICES,
        default='group',
        help_text='Type of chat room'
    )
    
    is_active = models.BooleanField(
        default=True,
        help_text='Whether the chat room is active'
    )
    
    is_private = models.BooleanField(
        default=False,
        help_text='Whether the chat room is private'
    )
    
    max_participants = models.PositiveIntegerField(
        null=True,
        blank=True,
        help_text='Maximum number of participants (optional)'
    )
    
    last_message_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text='When the last message was sent'
    )
    
    last_message_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='last_message_rooms',
        help_text='User who sent the last message'
    )
    
    message_count = models.PositiveIntegerField(
        default=0,
        help_text='Number of messages in the room'
    )
    
    class Meta:
        db_table = 'chat_chatroom'
        verbose_name = 'Chat Room'
        verbose_name_plural = 'Chat Rooms'
        ordering = ['-last_message_at', '-created_at']
        indexes = [
            models.Index(fields=['room_type', 'is_active']),
            models.Index(fields=['created_by', 'created_at']),
            models.Index(fields=['is_active', 'last_message_at']),
            models.Index(fields=['last_message_at']),
        ]
    
    def __str__(self):
        return f"{self.name} ({self.get_room_type_display()})"
    
    def add_participant(self, user):
        """Add a participant to the chat room"""
        if self.max_participants and self.participants.count() >= self.max_participants:
            raise ValueError("Chat room is at maximum capacity")
        
        if user not in self.participants.all():
            self.participants.add(user)
            return True
        return False
    
    def remove_participant(self, user):
        """Remove a participant from the chat room"""
        if user in self.participants.all():
            self.participants.remove(user)
            return True
        return False
    
    def is_participant(self, user):
        """Check if user is a participant in the room"""
        return self.participants.filter(id=user.id).exists()
    
    def update_last_message(self, message):
        """Update last message info"""
        self.last_message_at = message.timestamp
        self.last_message_by = message.sender
        self.message_count += 1
        self.save(update_fields=['last_message_at', 'last_message_by', 'message_count'])
    
    def get_participants_count(self):
        """Get the number of participants"""
        return self.participants.count()
    
    @classmethod
    def get_user_rooms(cls, user):
        """Get all rooms for a user"""
        return cls.objects.filter(
            participants=user,
            is_active=True
        ).distinct()
    
    @classmethod
    def get_direct_message_room(cls, user1, user2):
        """Get or create a direct message room between two users"""
        room = cls.objects.filter(
            room_type='direct',
            participants=user1,
            is_active=True
        ).filter(
            participants=user2
        ).distinct().first()
        
        if not room:
            room = cls.objects.create(
                name=f"{user1.username} & {user2.username}",
                room_type='direct',
                created_by=user1,
                is_private=True
            )
            room.participants.add(user1, user2)
        
        return room


class Message(models.Model):
    """
    Model for chat messages
    """
    MESSAGE_TYPE_CHOICES = [
        ('text', 'Text'),
        ('image', 'Image'),
        ('file', 'File'),
        ('system', 'System Message'),
    ]
    
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
        help_text='Unique identifier for the message'
    )
    
    chatroom = models.ForeignKey(
        ChatRoom,
        on_delete=models.CASCADE,
        related_name='messages',
        help_text='Chat room this message belongs to'
    )
    
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='sent_messages',
        help_text='User who sent the message'
    )
    
    content = models.TextField(
        help_text='Message content'
    )
    
    timestamp = models.DateTimeField(
        auto_now_add=True,
        help_text='When the message was sent'
    )
    
    # Additional fields for enhanced functionality
    message_type = models.CharField(
        max_length=20,
        choices=MESSAGE_TYPE_CHOICES,
        default='text',
        help_text='Type of message'
    )
    
    is_edited = models.BooleanField(
        default=False,
        help_text='Whether the message has been edited'
    )
    
    edited_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text='When the message was last edited'
    )
    
    is_deleted = models.BooleanField(
        default=False,
        help_text='Whether the message has been deleted'
    )
    
    deleted_at = models.DateTimeField(
        null=True,
        blank=True,
        help_text='When the message was deleted'
    )
    
    reply_to = models.ForeignKey(
        'self',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='replies',
        help_text='Message this is replying to'
    )
    
    attachment = models.FileField(
        upload_to='chat_attachments/',
        null=True,
        blank=True,
        help_text='File attachment for the message'
    )
    
    read_by = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        related_name='read_messages',
        blank=True,
        help_text='Users who have read this message'
    )
    
    class Meta:
        db_table = 'chat_message'
        verbose_name = 'Message'
        verbose_name_plural = 'Messages'
        ordering = ['timestamp']
        indexes = [
            models.Index(fields=['chatroom', 'timestamp']),
            models.Index(fields=['sender', 'timestamp']),
            models.Index(fields=['message_type', 'timestamp']),
            models.Index(fields=['is_deleted', 'timestamp']),
            models.Index(fields=['reply_to', 'timestamp']),
        ]
    
    def __str__(self):
        return f"{self.sender.username} in {self.chatroom.name}: {self.content[:50]}..."
    
    def save(self, *args, **kwargs):
        """Override save to update chat room last message info"""
        is_new = self.pk is None
        super().save(*args, **kwargs)
        
        if is_new and not self.is_deleted:
            # Update chat room last message info when new message is created
            self.chatroom.update_last_message(self)
    
    def mark_as_read(self, user):
        """Mark message as read by a user"""
        if user not in self.read_by.all():
            self.read_by.add(user)
    
    def mark_as_unread(self, user):
        """Mark message as unread by a user"""
        if user in self.read_by.all():
            self.read_by.remove(user)
    
    def is_read_by(self, user):
        """Check if message is read by user"""
        return self.read_by.filter(id=user.id).exists()
    
    def soft_delete(self):
        """Soft delete the message"""
        self.is_deleted = True
        self.deleted_at = timezone.now()
        self.save(update_fields=['is_deleted', 'deleted_at'])
    
    @classmethod
    def get_room_messages(cls, chatroom, limit=50):
        """Get messages for a chat room"""
        return cls.objects.filter(
            chatroom=chatroom,
            is_deleted=False
        ).select_related('sender', 'reply_to').order_by('-timestamp')[:limit]
    
    @classmethod
    def get_unread_count(cls, user, chatroom=None):
        """Get unread message count for user"""
        queryset = cls.objects.filter(
            chatroom__participants=user,
            is_deleted=False
        ).exclude(read_by=user)
        
        if chatroom:
            queryset = queryset.filter(chatroom=chatroom)
        
        return queryset.count()
