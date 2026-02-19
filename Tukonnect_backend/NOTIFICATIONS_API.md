# Notifications API Documentation

## Overview
The Notifications API provides endpoints for managing user notifications in the Tukonnect platform. Users can view, mark as read, and manage their notifications, while admins can create notifications for users.

## Base URL
All notification endpoints are under `/api/notifications/`

## Authentication
Most endpoints require JWT authentication. Include the access token in the Authorization header:
```
Authorization: Bearer <access_token>
```

## Endpoints

### 1. List Notifications
**GET** `/api/notifications/`

**Description:** Get all notifications for the logged-in user

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `is_read` (optional): Filter by read status (`true` or `false`)
- `type` (optional): Filter by notification type (`job`, `event`, `mentorship`, `system`, `forum`, `chat`)

**Example Requests:**
```
GET /api/notifications/
GET /api/notifications/?is_read=false
GET /api/notifications/?type=job
GET /api/notifications/?is_read=false&type=event
```

**Response:**
```json
{
    "count": 5,
    "next": null,
    "previous": null,
    "results": [
        {
            "id": 1,
            "title": "New Job Opportunity",
            "type": "job",
            "type_display": "Job",
            "is_read": false,
            "created_at": "2025-01-11T10:30:00Z",
            "action_url": "https://tukonnect.com/jobs/123"
        },
        {
            "id": 2,
            "title": "Event Reminder",
            "type": "event",
            "type_display": "Event",
            "is_read": true,
            "created_at": "2025-01-11T09:15:00Z",
            "action_url": null
        }
    ]
}
```

### 2. Get Notification Statistics
**GET** `/api/notifications/stats/`

**Description:** Get notification statistics for the logged-in user

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
    "total_notifications": 15,
    "unread_count": 3,
    "read_count": 12,
    "notifications_by_type": {
        "job": 5,
        "event": 4,
        "mentorship": 3,
        "system": 2,
        "forum": 1
    }
}
```

### 3. Get Notification Detail
**GET** `/api/notifications/{notification_id}/`

**Description:** Get details of a specific notification (automatically marks as read)

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
    "id": 1,
    "title": "New Job Opportunity",
    "message": "A new job opportunity matching your profile has been posted. Click to view details.",
    "type": "job",
    "type_display": "Job",
    "is_read": true,
    "created_at": "2025-01-11T10:30:00Z",
    "action_url": "https://tukonnect.com/jobs/123",
    "metadata": {
        "job_id": 123,
        "company": "Tech Corp"
    }
}
```

### 4. Mark Notification as Read
**POST** `/api/notifications/{notification_id}/mark-read/`

**Description:** Mark a specific notification as read

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
    "message": "Notification marked as read",
    "notification": {
        "id": 1,
        "title": "New Job Opportunity",
        "message": "A new job opportunity matching your profile has been posted.",
        "type": "job",
        "type_display": "Job",
        "is_read": true,
        "created_at": "2025-01-11T10:30:00Z",
        "action_url": "https://tukonnect.com/jobs/123",
        "metadata": {}
    }
}
```

### 5. Mark All Notifications as Read
**POST** `/api/notifications/mark-all-read/`

**Description:** Mark all notifications as read for the logged-in user

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
    "message": "5 notifications marked as read",
    "marked_count": 5
}
```

### 6. Delete Notification
**DELETE** `/api/notifications/{notification_id}/delete/`

**Description:** Delete a specific notification

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
    "message": "Notification deleted successfully"
}
```

### 7. Delete All Notifications
**DELETE** `/api/notifications/delete-all/`

**Description:** Delete all notifications for the logged-in user

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
    "message": "10 notifications deleted successfully",
    "deleted_count": 10
}
```

## Admin Endpoints

### 8. Create Notification (Admin Only)
**POST** `/api/notifications/create/`

**Description:** Create a notification for a specific user (admin only)

**Headers:**
```
Authorization: Bearer <admin_access_token>
```

**Request Body:**
```json
{
    "user": 1,
    "title": "System Maintenance",
    "message": "The system will be under maintenance from 2 AM to 4 AM tomorrow.",
    "type": "system",
    "action_url": "https://tukonnect.com/maintenance",
    "metadata": {
        "maintenance_id": 456,
        "duration": "2 hours"
    }
}
```

**Response:**
```json
{
    "id": 3,
    "user": 1,
    "title": "System Maintenance",
    "message": "The system will be under maintenance from 2 AM to 4 AM tomorrow.",
    "type": "system",
    "is_read": false,
    "created_at": "2025-01-11T11:00:00Z",
    "action_url": "https://tukonnect.com/maintenance",
    "metadata": {
        "maintenance_id": 456,
        "duration": "2 hours"
    }
}
```

### 9. Bulk Create Notifications (Admin Only)
**POST** `/api/notifications/bulk-create/`

**Description:** Create notifications for multiple users (admin only)

**Headers:**
```
Authorization: Bearer <admin_access_token>
```

**Request Body:**
```json
{
    "user_ids": [1, 2, 3, 4, 5],
    "title": "New Feature Release",
    "message": "We've released a new feature! Check it out in your dashboard.",
    "type": "system",
    "action_url": "https://tukonnect.com/features",
    "metadata": {
        "feature_name": "Advanced Search",
        "version": "2.1.0"
    }
}
```

**Response:**
```json
{
    "message": "5 notifications created successfully",
    "notifications_created": 5
}
```

## Notification Types

The following notification types are supported:

- **`job`**: Job-related notifications (new jobs, applications, etc.)
- **`event`**: Event notifications (upcoming events, reminders, etc.)
- **`mentorship`**: Mentorship notifications (mentor requests, session updates, etc.)
- **`system`**: System notifications (maintenance, updates, etc.)
- **`forum`**: Forum notifications (new posts, replies, etc.)
- **`chat`**: Chat notifications (new messages, mentions, etc.)

## Error Responses

### 400 Bad Request
```json
{
    "field_name": ["Error message"]
}
```

### 401 Unauthorized
```json
{
    "detail": "Authentication credentials were not provided."
}
```

### 403 Forbidden
```json
{
    "detail": "You do not have permission to perform this action."
}
```

### 404 Not Found
```json
{
    "detail": "Not found."
}
```

## Usage Examples

### Frontend Integration

```javascript
// Get unread notifications
const getUnreadNotifications = async () => {
    const response = await fetch('/api/notifications/?is_read=false', {
        headers: {
            'Authorization': `Bearer ${accessToken}`
        }
    });
    return response.json();
};

// Mark notification as read
const markAsRead = async (notificationId) => {
    const response = await fetch(`/api/notifications/${notificationId}/mark-read/`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`
        }
    });
    return response.json();
};

// Get notification stats for badge
const getNotificationStats = async () => {
    const response = await fetch('/api/notifications/stats/', {
        headers: {
            'Authorization': `Bearer ${access_token}`
        }
    });
    return response.json();
};
```

### Admin Usage

```javascript
// Create notification for user
const createNotification = async (userId, title, message, type) => {
    const response = await fetch('/api/notifications/create/', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${adminToken}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            user: userId,
            title: title,
            message: message,
            type: type
        })
    });
    return response.json();
};

// Bulk create notifications
const bulkCreateNotifications = async (userIds, title, message, type) => {
    const response = await fetch('/api/notifications/bulk-create/', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${adminToken}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            user_ids: userIds,
            title: title,
            message: message,
            type: type
        })
    });
    return response.json();
};
```

## Best Practices

1. **Pagination**: The list endpoint supports pagination for large numbers of notifications
2. **Filtering**: Use query parameters to filter notifications by type or read status
3. **Auto-mark as read**: Accessing notification details automatically marks them as read
4. **Bulk operations**: Use bulk endpoints for better performance when managing multiple notifications
5. **Metadata**: Use the metadata field to store additional context for notifications
6. **Action URLs**: Provide action URLs to direct users to relevant pages when they click notifications
