import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import { 
  fetchRoom, 
  fetchRoomMessages,
  markMessagesAsRead,
  clearCurrentRoom,
  clearRoomMessages,
  addMessage,
  updateMessage,
  deleteMessage,
  updateRoomInfo,
  setOnlineUsers,
  sendMessage
} from '../../store/slices/chatSlice';
import ProfilePicture from '../../components/ui/ProfilePicture';

const ChatRoom = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  const [message, setMessage] = useState('');
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [typingUsers, setTypingUsers] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showRoomMenu, setShowRoomMenu] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const menuRef = useRef(null);

  const { currentRoom, roomMessages, isLoading, error } = useSelector((state) => state.chat);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const messages = roomMessages[id] || [];
  const members = currentRoom?.participants || [];

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (id) {
      dispatch(fetchRoom(id));
      dispatch(fetchRoomMessages({ roomId: id }));
      // Note: Room members are included in the room detail response, no need to fetch separately
    }
    
    return () => {
      dispatch(clearCurrentRoom());
      dispatch(clearRoomMessages(id));
    };
  }, [dispatch, id, isAuthenticated]); // Removed navigate from dependencies

  // WebSocket connection
  useEffect(() => {
    if (id && isAuthenticated && user) {
      // Try WebSocket connection with timeout and fallback
      const newSocket = io(`ws://localhost:8000/ws/chat/${id}/`, {
        auth: {
          token: localStorage.getItem('access_token'),
          user_id: user.id
        },
        timeout: 5000, // 5 second timeout
        reconnection: false, // Disable auto-reconnection to reduce noise
        forceNew: true
      });

      newSocket.on('connect', () => {
        console.log('✅ Connected to chat room via WebSocket');
        setIsConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('❌ Disconnected from chat room');
        setIsConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.log('⚠️ WebSocket connection failed, using HTTP API fallback');
        setIsConnected(false);
        newSocket.disconnect(); // Stop trying to reconnect
      });

      newSocket.on('message', (data) => {
        dispatch(addMessage({ roomId: id, message: data }));
        scrollToBottom();
      });

      newSocket.on('message_updated', (data) => {
        dispatch(updateMessage({ roomId: id, messageId: data.id, message: data }));
      });

      newSocket.on('message_deleted', (data) => {
        dispatch(deleteMessage({ roomId: id, messageId: data.id }));
      });

      newSocket.on('room_updated', (data) => {
        dispatch(updateRoomInfo({ roomId: id, roomData: data }));
      });

      newSocket.on('user_typing', (data) => {
        setTypingUsers(prev => {
          const filtered = prev.filter(u => u.id !== data.user.id);
          return [...filtered, data.user];
        });
        
        // Remove user from typing after 3 seconds
        setTimeout(() => {
          setTypingUsers(prev => prev.filter(u => u.id !== data.user.id));
        }, 3000);
      });

      newSocket.on('user_stopped_typing', (data) => {
        setTypingUsers(prev => prev.filter(u => u.id !== data.user.id));
      });

      newSocket.on('online_users', (data) => {
        dispatch(setOnlineUsers({ roomId: id, users: data.users }));
      });

      newSocket.on('error', (error) => {
        console.error('Socket error:', error);
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    }
  }, [id, isAuthenticated, user, dispatch]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle click outside to close dropdown menu
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowRoomMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Refresh messages when connection is restored
  useEffect(() => {
    if (isConnected && id) {
      // Refetch messages when coming back online to get any missed messages
      dispatch(fetchRoomMessages({ roomId: id }));
    }
  }, [isConnected, id, dispatch]);

  // Mark messages as read when user is active
  useEffect(() => {
    if (messages.length > 0 && isAuthenticated) {
      const unreadMessages = messages.filter(msg => 
        !msg.is_read && msg.author?.id !== user?.id
      );
      
      if (unreadMessages.length > 0) {
        const messageIds = unreadMessages.map(msg => msg.id);
        dispatch(markMessagesAsRead({ roomId: id, messageIds }));
      }
    }
  }, [messages, isAuthenticated, user, dispatch, id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!message.trim()) {
      return;
    }

    const messageContent = message.trim();
    setMessage(''); // Clear input immediately for better UX
    
    // Stop typing indicator
    if (isTyping && socket && isConnected) {
      socket.emit('stop_typing');
      setIsTyping(false);
    }

    // Try WebSocket first if available, otherwise use API
    if (socket && isConnected) {
      // Send via WebSocket for real-time delivery
      const messageData = {
        content: messageContent,
        room_id: id,
        author_id: user.id
      };
      socket.emit('message', messageData);
    } else {
      // Send via API as fallback (works offline)
      try {
        const result = await dispatch(sendMessage({ 
          roomId: id, 
          content: messageContent, 
          messageType: 'text' 
        })).unwrap();
        console.log('Message sent successfully:', result);
      } catch (error) {
        console.error('Failed to send message:', error);
        // Restore message to input if sending failed
        setMessage(messageContent);
        
        // Get a more descriptive error message
        let errorMessage = 'Unknown error';
        if (error.response?.data) {
          errorMessage = typeof error.response.data === 'string' 
            ? error.response.data 
            : JSON.stringify(error.response.data);
        } else if (error.message) {
          errorMessage = error.message;
        } else if (typeof error === 'string') {
          errorMessage = error;
        }
        
        alert(`Failed to send message: ${errorMessage}`);
      }
    }
  };

  const handleTyping = (e) => {
    setMessage(e.target.value);
    
    if (!isTyping && socket && isConnected) {
      socket.emit('typing');
      setIsTyping(true);
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing
    typingTimeoutRef.current = setTimeout(() => {
      if (socket && isConnected) {
        socket.emit('stop_typing');
        setIsTyping(false);
      }
    }, 1000);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatMessageDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) {
      return 'Today';
    } else if (diffInDays === 1) {
      return 'Yesterday';
    } else if (diffInDays < 7) {
      return date.toLocaleDateString('en-US', { weekday: 'long' });
    } else {
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-vh-100 bg-light py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-6">
              <div className="card border-0 shadow-sm">
                <div className="card-body text-center py-5">
                  <i className="bi bi-shield-exclamation text-muted" style={{ fontSize: '3rem' }}></i>
                  <h3 className="h5 fw-medium text-theme-primary mt-3 mb-2">Authentication Required</h3>
                  <p className="text-muted mb-4">
                    Please login to access chat rooms.
                  </p>
                  <button
                    onClick={() => navigate('/login')}
                    className="btn btn-primary"
                  >
                    <i className="bi bi-box-arrow-in-right me-2"></i>Login
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-vh-100 bg-light py-5">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <div className="card border-0 shadow-sm">
                <div className="card-body p-5">
                  <div className="placeholder-glow">
                    <div className="d-flex align-items-center mb-4">
                      <div className="placeholder rounded-circle me-3" style={{ width: '48px', height: '48px' }}></div>
                      <div>
                        <span className="placeholder col-6 mb-2"></span>
                        <span className="placeholder col-4"></span>
                      </div>
                    </div>
                    <div className="placeholder col-12 mb-3" style={{ height: '200px' }}></div>
                    <div className="placeholder col-12" style={{ height: '50px' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !currentRoom) {
    return (
      <div className="min-vh-100 bg-light py-5">
        <div className="container">
          <div className="row justify-content-center">
            <div className="col-lg-6">
              <div className="card border-0 shadow-sm">
                <div className="card-body text-center py-5">
                  <i className="bi bi-exclamation-triangle text-warning" style={{ fontSize: '3rem' }}></i>
                  <h3 className="h5 fw-medium text-theme-primary mt-3 mb-2">Chat room not found</h3>
                  <p className="text-muted mb-4">
                    The chat room you're looking for doesn't exist or you don't have access to it.
                  </p>
                  <button
                    onClick={() => navigate('/chat')}
                    className="btn btn-primary"
                  >
                    <i className="bi bi-arrow-left me-2"></i>Back to Chat Rooms
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 bg-light">
      <div className="container-fluid">
        <div className="row g-0">
          {/* Main Chat Area */}
          <div className="col-12 col-lg-9">
            <div className="d-flex flex-column h-100">
              {/* Chat Header */}
              <div className="card border-0 shadow-sm mb-0 flex-shrink-0">
                <div className="card-body py-3">
                  <div className="d-flex align-items-center justify-content-between">
                    <div className="d-flex align-items-center">
                      <button
                        onClick={() => navigate('/chat')}
                        className="btn btn-outline-secondary btn-sm me-3"
                      >
                        <i className="bi bi-arrow-left"></i>
                      </button>
                      <div>
                        <h5 className="mb-0 fw-semibold text-theme-primary">{currentRoom.name}</h5>
                        <small className="text-muted">
                          <i className="bi bi-people me-1"></i>
                          {members.filter(m => m.is_online).length} online • {members.length} members
                        </small>
                      </div>
                    </div>
                    <div className="d-flex align-items-center">
                    <div className={`badge rounded-pill me-2 ${isConnected ? 'bg-success' : 'bg-warning'}`}>
                      <i className={`bi ${isConnected ? 'bi-wifi' : 'bi-wifi-off'} me-1`}></i>
                      {isConnected ? 'Online' : 'Offline'}
                    </div>
                      <div className="dropdown" ref={menuRef}>
                        <button 
                          className="btn btn-outline-secondary btn-sm" 
                          onClick={() => setShowRoomMenu(!showRoomMenu)}
                          type="button"
                        >
                          <i className="bi bi-three-dots-vertical"></i>
                        </button>
                        {showRoomMenu && (
                          <ul className="dropdown-menu show" style={{ position: 'absolute', right: 0, top: '100%', zIndex: 1050 }}>
                            <li>
                              <button className="dropdown-item" onClick={() => setShowRoomMenu(false)}>
                                <i className="bi bi-gear me-2"></i>Room Settings
                              </button>
                            </li>
                            <li>
                              <button className="dropdown-item" onClick={() => setShowRoomMenu(false)}>
                                <i className="bi bi-people me-2"></i>Manage Members
                              </button>
                            </li>
                            <li><hr className="dropdown-divider" /></li>
                            <li>
                              <button className="dropdown-item text-danger" onClick={() => setShowRoomMenu(false)}>
                                <i className="bi bi-box-arrow-right me-2"></i>Leave Room
                              </button>
                            </li>
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Messages Area */}
              <div className="card border-0 shadow-sm flex-grow-1 d-flex flex-column">
                {/* Messages */}
                <div className="card-body flex-grow-1 overflow-auto p-4" style={{ minHeight: '400px', maxHeight: 'calc(100vh - 300px)' }}>
                  {/* Offline indicator */}
                  {!isConnected && (
                    <div className="alert alert-warning alert-dismissible fade show mb-3" role="alert">
                      <i className="bi bi-wifi-off me-2"></i>
                      <strong>You're offline.</strong> Messages will be sent when you're back online.
                      <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                    </div>
                  )}
                  
                  {messages.length === 0 ? (
                    <div className="text-center py-5">
                      <i className="bi bi-chat-dots text-muted" style={{ fontSize: '3rem' }}></i>
                      <h5 className="text-muted mt-3 mb-2">No messages yet</h5>
                      <p className="text-muted mb-0">Start the conversation by sending a message!</p>
                    </div>
                  ) : (
                    <div className="d-flex flex-column gap-3">
                      {messages.map((msg, index) => {
                        const prevMessage = index > 0 ? messages[index - 1] : null;
                      const showDate = !prevMessage || 
                        formatMessageDate(msg.timestamp || msg.created_at) !== formatMessageDate(prevMessage.timestamp || prevMessage.created_at);
                        const isOwnMessage = (msg.sender?.id || msg.author?.id) === user?.id;
                        
                        return (
                          <div key={msg.id}>
                            {showDate && (
                              <div className="text-center my-3">
                                <span className="badge bg-light text-muted">
                                  {formatMessageDate(msg.timestamp || msg.created_at)}
                                </span>
                              </div>
                            )}
                            <div className={`d-flex ${isOwnMessage ? 'justify-content-end' : 'justify-content-start'}`}>
                              <div className={`d-flex align-items-end ${isOwnMessage ? 'flex-row-reverse' : ''}`} style={{ maxWidth: '70%' }}>
                                {!isOwnMessage && (
                                  <div className="flex-shrink-0 me-2">
                                    <ProfilePicture
                                      user={msg.sender || msg.author}
                                      size="xs"
                                      showBorder={true}
                                    />
                                  </div>
                                )}
                                <div className={`d-flex flex-column ${isOwnMessage ? 'align-items-end' : 'align-items-start'}`}>
                                  {!isOwnMessage && (
                                    <small className="text-muted mb-1">
                                      {(msg.sender?.username || msg.author?.username) || 'Anonymous'}
                                    </small>
                                  )}
                                  <div
                                    className={`px-3 py-2 rounded-3 ${
                                      isOwnMessage
                                        ? 'bg-primary text-white'
                                        : 'bg-white border text-theme-primary'
                                    }`}
                                    style={{ 
                                      borderRadius: isOwnMessage ? '18px 18px 4px 18px' : '18px 18px 18px 4px'
                                    }}
                                  >
                                    <p className="mb-0 small">{msg.content}</p>
                                  </div>
                                  <small className={`text-muted mt-1 ${isOwnMessage ? 'text-end' : 'text-start'}`}>
                                    {formatDate(msg.timestamp || msg.created_at)}
                                    {msg.edited_at && msg.edited_at !== (msg.timestamp || msg.created_at) && ' (edited)'}
                                    {isOwnMessage && (
                                      <span className="ms-1">
                                        {isConnected ? (
                                          <i className="bi bi-check2-all text-primary" title="Delivered"></i>
                                        ) : (
                                          <i className="bi bi-check2 text-muted" title="Sent"></i>
                                        )}
                                      </span>
                                    )}
                                  </small>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  
                  {/* Typing Indicator */}
                  {typingUsers.length > 0 && (
                    <div className="d-flex justify-content-start mb-3">
                      <div className="d-flex align-items-center bg-light rounded-pill px-3 py-2">
                        <div className="spinner-border spinner-border-sm text-primary me-2" role="status">
                          <span className="visually-hidden">Loading...</span>
                        </div>
                        <small className="text-muted">
                          {typingUsers.map(u => u.username).join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
                        </small>
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <div className="card-footer bg-white border-top flex-shrink-0">
                  <form onSubmit={handleSendMessage} className="d-flex gap-2">
                    <div className="flex-grow-1">
                      <input
                        type="text"
                        value={message}
                        onChange={handleTyping}
                        placeholder={isConnected ? "Type a message..." : "Type a message... (will be sent when online)"}
                        className="form-control"
                        autoFocus
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={!message.trim()}
                      className={`btn ${isConnected ? 'btn-primary' : 'btn-outline-primary'}`}
                      title={isConnected ? 'Send message' : 'Send message (will be delivered when online)'}
                    >
                      <i className="bi bi-send"></i>
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>

          {/* Members Sidebar */}
          <div className="col-12 col-lg-3">
            <div className="card border-0 shadow-sm" style={{ minHeight: 'calc(100vh - 2rem)' }}>
              <div className="card-header bg-white border-bottom">
                <h6 className="mb-0 fw-semibold">
                  <i className="bi bi-people me-2"></i>
                  Members ({members.length})
                </h6>
              </div>
              <div className="card-body p-3" style={{ maxHeight: 'calc(100vh - 200px)', overflowY: 'auto' }}>
                <div className="d-flex flex-column gap-2">
                  {members.map((member) => (
                    <div key={member.id} className="d-flex align-items-center p-2 rounded hover-bg-light">
                      <ProfilePicture
                        user={member}
                        size="sm"
                        showBorder={true}
                        className="me-3"
                      />
                      <div className="flex-grow-1">
                        <p className="mb-0 small fw-semibold text-truncate">
                          {member.username}
                        </p>
                        <div className="d-flex align-items-center">
                          <div className={`badge rounded-pill me-1 ${member.is_online ? 'bg-success' : 'bg-secondary'}`} style={{ width: '6px', height: '6px' }}></div>
                          <small className="text-muted">
                            {member.is_online ? 'Online' : 'Offline'}
                          </small>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card-footer bg-light">
                <button className="btn btn-outline-primary btn-sm w-100">
                  <i className="bi bi-person-plus me-2"></i>Invite Members
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatRoom;
