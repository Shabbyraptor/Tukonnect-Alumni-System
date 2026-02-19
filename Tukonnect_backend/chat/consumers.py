import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from django.utils import timezone
from .models import ChatRoom, Message

User = get_user_model()


class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.room_id = self.scope['url_route']['kwargs']['roomId']
        self.room_group_name = f'chat_{self.room_id}'
        self.user = self.scope['user']

        # Check if user is authenticated
        if not self.user.is_authenticated:
            await self.close()
            return

        # Check if room exists and user is a participant
        room = await self.get_room()
        if not room or not await self.is_participant():
            await self.close()
            return

        # Join room group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        await self.accept()

        # Send user joined message
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'user_joined',
                'user': {
                    'id': self.user.id,
                    'username': self.user.username,
                    'full_name': self.user.full_name
                }
            }
        )

    async def disconnect(self, close_code):
        # Leave room group
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

        # Send user left message
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'user_left',
                'user': {
                    'id': self.user.id,
                    'username': self.user.username,
                    'full_name': self.user.full_name
                }
            }
        )

    # Receive message from WebSocket
    async def receive(self, text_data):
        try:
            text_data_json = json.loads(text_data)
            message_type = text_data_json.get('type', 'message')
            
            if message_type == 'message':
                await self.handle_message(text_data_json)
            elif message_type == 'typing':
                await self.handle_typing(text_data_json)
            elif message_type == 'read':
                await self.handle_read_message(text_data_json)
            
        except json.JSONDecodeError:
            await self.send(text_data=json.dumps({
                'type': 'error',
                'message': 'Invalid JSON format'
            }))

    async def handle_message(self, data):
        content = data.get('content', '').strip()
        reply_to = data.get('reply_to')
        message_type = data.get('message_type', 'text')

        if not content:
            await self.send(text_data=json.dumps({
                'type': 'error',
                'message': 'Message content cannot be empty'
            }))
            return

        # Save message to database
        message = await self.save_message(content, reply_to, message_type)
        
        if message:
            # Send message to room group
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    'type': 'chat_message',
                    'message': {
                        'id': str(message.id),
                        'content': message.content,
                        'message_type': message.message_type,
                        'timestamp': message.timestamp.isoformat(),
                        'sender': {
                            'id': message.sender.id,
                            'username': message.sender.username,
                            'full_name': message.sender.full_name,
                            'role': message.sender.role
                        },
                        'reply_to': {
                            'id': str(message.reply_to.id),
                            'content': message.reply_to.content[:100],
                            'sender': {
                                'username': message.reply_to.sender.username
                            }
                        } if message.reply_to else None
                    }
                }
            )

    async def handle_typing(self, data):
        is_typing = data.get('is_typing', False)
        
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'typing_indicator',
                'user': {
                    'id': self.user.id,
                    'username': self.user.username,
                    'full_name': self.user.full_name
                },
                'is_typing': is_typing
            }
        )

    async def handle_read_message(self, data):
        message_id = data.get('message_id')
        if message_id:
            await self.mark_message_as_read(message_id)

    # Receive message from room group
    async def chat_message(self, event):
        message = event['message']

        # Send message to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'message',
            'message': message
        }))

    async def user_joined(self, event):
        user = event['user']

        # Send user joined notification to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'user_joined',
            'user': user
        }))

    async def user_left(self, event):
        user = event['user']

        # Send user left notification to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'user_left',
            'user': user
        }))

    async def typing_indicator(self, event):
        user = event['user']
        is_typing = event['is_typing']

        # Send typing indicator to WebSocket
        await self.send(text_data=json.dumps({
            'type': 'typing',
            'user': user,
            'is_typing': is_typing
        }))

    @database_sync_to_async
    def get_room(self):
        """Get chat room from database"""
        try:
            return ChatRoom.objects.get(id=self.room_id, is_active=True)
        except ChatRoom.DoesNotExist:
            return None

    @database_sync_to_async
    def is_participant(self):
        """Check if user is a participant in the room"""
        try:
            room = ChatRoom.objects.get(id=self.room_id)
            return room.is_participant(self.user)
        except ChatRoom.DoesNotExist:
            return False

    @database_sync_to_async
    def save_message(self, content, reply_to=None, message_type='text'):
        """Save message to database"""
        try:
            room = ChatRoom.objects.get(id=self.room_id)
            
            # Get reply_to message if provided
            reply_to_message = None
            if reply_to:
                try:
                    reply_to_message = Message.objects.get(id=reply_to, chatroom=room)
                except Message.DoesNotExist:
                    pass

            message = Message.objects.create(
                chatroom=room,
                sender=self.user,
                content=content,
                message_type=message_type,
                reply_to=reply_to_message
            )
            
            return message
        except ChatRoom.DoesNotExist:
            return None

    @database_sync_to_async
    def mark_message_as_read(self, message_id):
        """Mark message as read by user"""
        try:
            message = Message.objects.get(id=message_id, chatroom__participants=self.user)
            message.mark_as_read(self.user)
        except Message.DoesNotExist:
            pass
