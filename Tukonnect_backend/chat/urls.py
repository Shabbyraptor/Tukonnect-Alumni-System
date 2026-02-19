from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
# router.register(r'messages', views.MessageViewSet)
# router.register(r'rooms', views.RoomViewSet)

urlpatterns = [
    path('', include(router.urls)),
    
    # Chat room endpoints
    path('rooms/', views.ChatRoomListView.as_view(), name='chatroom-list'),
    path('rooms/create/', views.ChatRoomCreateView.as_view(), name='chatroom-create'),
    path('rooms/<uuid:pk>/', views.ChatRoomDetailView.as_view(), name='chatroom-detail'),
    path('rooms/<uuid:pk>/update/', views.ChatRoomUpdateView.as_view(), name='chatroom-update'),
    path('rooms/<uuid:pk>/delete/', views.ChatRoomDeleteView.as_view(), name='chatroom-delete'),
    path('rooms/<uuid:room_id>/add-participant/', views.add_participant, name='add-participant'),
    path('rooms/<uuid:room_id>/remove-participant/', views.remove_participant, name='remove-participant'),
    path('rooms/<uuid:room_id>/mark-read/', views.mark_messages_as_read, name='mark-messages-read'),
    
    # Message endpoints
    path('messages/', views.MessageListView.as_view(), name='message-list'),
    path('messages/create/', views.MessageCreateView.as_view(), name='message-create'),
    path('messages/<uuid:pk>/', views.MessageDetailView.as_view(), name='message-detail'),
    path('messages/<uuid:pk>/update/', views.MessageUpdateView.as_view(), name='message-update'),
    path('messages/<uuid:pk>/delete/', views.MessageDeleteView.as_view(), name='message-delete'),
    
    # Room-specific messages
    path('rooms/<uuid:room_id>/messages/', views.MessageListView.as_view(), name='room-messages'),
    
    # Utility endpoints
    path('direct-message/', views.create_direct_message, name='create-direct-message'),
    path('types/', views.room_types, name='chat-types'),
    path('summary/', views.UserChatSummaryView.as_view(), name='user-chat-summary'),
    path('stats/', views.ChatStatsView.as_view(), name='chat-stats'),
]
