# Events API Documentation

## Overview
The Events API provides endpoints for managing events and RSVPs in the Tukonnect platform. Admins can create, update, and delete events, while users can view events and manage their RSVPs.

## Base URL
All event endpoints are under `/api/events/`

## Authentication
Most endpoints require JWT authentication. Include the access token in the Authorization header:
```
Authorization: Bearer <access_token>
```

## Endpoints

### 1. List Events
**GET** `/api/events/`

**Description:** Get all active events with filtering options

**Headers:** None required

**Query Parameters:**
- `category` (optional): Filter by event category
- `date_from` (optional): Filter events from this date (ISO format)
- `date_to` (optional): Filter events until this date (ISO format)
- `time_filter` (optional): Filter by time (`upcoming` or `past`)
- `search` (optional): Search in title and description

**Example Requests:**
```
GET /api/events/
GET /api/events/?category=workshop
GET /api/events/?time_filter=upcoming
GET /api/events/?search=networking
GET /api/events/?date_from=2025-01-15T00:00:00Z&date_to=2025-01-31T23:59:59Z
```

**Response:**
```json
{
    "count": 3,
    "next": null,
    "previous": null,
    "results": [
        {
            "id": 1,
            "title": "Tech Networking Event",
            "description": "Join us for an evening of networking with tech professionals.",
            "date": "2025-01-15T18:00:00Z",
            "location": "Tech Hub, Nairobi",
            "created_by": 1,
            "created_by_name": "John Doe",
            "created_by_username": "johndoe",
            "max_attendees": 50,
            "is_active": true,
            "created_at": "2025-01-11T10:00:00Z",
            "updated_at": "2025-01-11T10:00:00Z",
            "category": "networking",
            "category_display": "Networking",
            "attendees_count": 15,
            "going_count": 12,
            "maybe_count": 3,
            "is_past": false,
            "is_upcoming": true,
            "is_full": false,
            "user_rsvp_status": "going",
            "image": null,
            "image_url": null
        }
    ]
}
```

### 2. Get Event Detail
**GET** `/api/events/{event_id}/`

**Description:** Get detailed information about a specific event

**Headers:** None required

**Response:**
```json
{
    "id": 1,
    "title": "Tech Networking Event",
    "description": "Join us for an evening of networking with tech professionals. We'll have speakers, food, and great opportunities to connect.",
    "date": "2025-01-15T18:00:00Z",
    "location": "Tech Hub, Nairobi",
    "created_by": 1,
    "created_by_name": "John Doe",
    "created_by_username": "johndoe",
    "created_by_role": "admin",
    "max_attendees": 50,
    "is_active": true,
    "created_at": "2025-01-11T10:00:00Z",
    "updated_at": "2025-01-11T10:00:00Z",
    "category": "networking",
    "category_display": "Networking",
    "attendees_count": 15,
    "going_count": 12,
    "maybe_count": 3,
    "not_going_count": 2,
    "is_past": false,
    "is_upcoming": true,
    "is_full": false,
    "can_rsvp": true,
    "user_rsvp": {
        "id": 1,
        "user": 2,
        "user_name": "Jane Smith",
        "user_username": "janesmith",
        "user_role": "student",
        "event": 1,
        "status": "going",
        "status_display": "Going",
        "comment": "Looking forward to it!",
        "created_at": "2025-01-11T11:00:00Z",
        "updated_at": "2025-01-11T11:00:00Z"
    },
    "image": null,
    "image_url": null
}
```

### 3. Get Event Attendees
**GET** `/api/events/{event_id}/attendees/`

**Description:** Get list of attendees for a specific event

**Headers:** None required

**Response:**
```json
{
    "id": 1,
    "title": "Tech Networking Event",
    "date": "2025-01-15T18:00:00Z",
    "attendees_count": 15,
    "going_count": 12,
    "maybe_count": 3,
    "not_going_count": 2,
    "attendees": [
        {
            "id": 1,
            "user": 2,
            "user_name": "Jane Smith",
            "user_username": "janesmith",
            "user_role": "student",
            "event": 1,
            "status": "going",
            "status_display": "Going",
            "comment": "Looking forward to it!",
            "created_at": "2025-01-11T11:00:00Z",
            "updated_at": "2025-01-11T11:00:00Z"
        }
    ],
    "going_attendees": [
        {
            "id": 1,
            "user": 2,
            "user_name": "Jane Smith",
            "user_username": "janesmith",
            "user_role": "student",
            "event": 1,
            "status": "going",
            "status_display": "Going",
            "comment": "Looking forward to it!",
            "created_at": "2025-01-11T11:00:00Z",
            "updated_at": "2025-01-11T11:00:00Z"
        }
    ],
    "maybe_attendees": [
        {
            "id": 2,
            "user": 3,
            "user_name": "Bob Johnson",
            "user_username": "bobjohnson",
            "user_role": "alumni",
            "event": 1,
            "status": "maybe",
            "status_display": "Maybe",
            "comment": "Will confirm closer to the date",
            "created_at": "2025-01-11T12:00:00Z",
            "updated_at": "2025-01-11T12:00:00Z"
        }
    ],
    "not_going_attendees": [
        {
            "id": 3,
            "user": 4,
            "user_name": "Alice Brown",
            "user_username": "alicebrown",
            "user_role": "student",
            "event": 1,
            "status": "not_going",
            "status_display": "Not Going",
            "comment": "Have a conflict",
            "created_at": "2025-01-11T13:00:00Z",
            "updated_at": "2025-01-11T13:00:00Z"
        }
    ]
}
```

### 4. RSVP to Event
**POST** `/api/events/{event_id}/rsvp/`

**Description:** Create or update RSVP for an event

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
    "status": "going",
    "comment": "Looking forward to it!"
}
```

**Response:**
```json
{
    "message": "RSVP updated successfully",
    "rsvp": {
        "id": 1,
        "user": 2,
        "user_name": "Jane Smith",
        "user_username": "janesmith",
        "user_role": "student",
        "event": 1,
        "status": "going",
        "status_display": "Going",
        "comment": "Looking forward to it!",
        "created_at": "2025-01-11T11:00:00Z",
        "updated_at": "2025-01-11T11:00:00Z"
    }
}
```

### 5. Delete RSVP
**DELETE** `/api/events/{event_id}/rsvp/delete/`

**Description:** Delete RSVP for an event

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
    "message": "RSVP deleted successfully"
}
```

### 6. Get User's RSVP Status
**GET** `/api/events/{event_id}/rsvp-status/`

**Description:** Get user's RSVP status for a specific event

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
    "rsvp": {
        "id": 1,
        "user": 2,
        "user_name": "Jane Smith",
        "user_username": "janesmith",
        "user_role": "student",
        "event": 1,
        "status": "going",
        "status_display": "Going",
        "comment": "Looking forward to it!",
        "created_at": "2025-01-11T11:00:00Z",
        "updated_at": "2025-01-11T11:00:00Z"
    },
    "can_rsvp": true
}
```

### 7. Get User's Events
**GET** `/api/events/my-events/`

**Description:** Get events for the logged-in user (created and RSVPed)

**Headers:**
```
Authorization: Bearer <access_token>
```

**Query Parameters:**
- `type` (optional): Filter by type (`created`, `rsvped`, or `all`)

**Example Requests:**
```
GET /api/events/my-events/
GET /api/events/my-events/?type=created
GET /api/events/my-events/?type=rsvped
```

**Response:**
```json
{
    "count": 2,
    "next": null,
    "previous": null,
    "results": [
        {
            "id": 1,
            "title": "Tech Networking Event",
            "description": "Join us for an evening of networking...",
            "date": "2025-01-15T18:00:00Z",
            "location": "Tech Hub, Nairobi",
            "category": "networking",
            "attendees_count": 15,
            "is_past": false,
            "is_upcoming": true,
            "rsvp_status": "going",
            "created_at": "2025-01-11T10:00:00Z"
        }
    ]
}
```

### 8. Get Event Categories
**GET** `/api/events/categories/`

**Description:** Get available event categories

**Headers:** None required

**Response:**
```json
{
    "categories": [
        {"value": "workshop", "label": "Workshop"},
        {"value": "seminar", "label": "Seminar"},
        {"value": "networking", "label": "Networking"},
        {"value": "conference", "label": "Conference"},
        {"value": "social", "label": "Social"},
        {"value": "career", "label": "Career"},
        {"value": "academic", "label": "Academic"},
        {"value": "other", "label": "Other"}
    ]
}
```

## Admin Endpoints

### 9. Create Event (Admin Only)
**POST** `/api/events/create/`

**Description:** Create a new event (admin only)

**Headers:**
```
Authorization: Bearer <admin_access_token>
Content-Type: multipart/form-data
```

**Request Body:**
```json
{
    "title": "New Workshop",
    "description": "Learn new skills in this hands-on workshop",
    "date": "2025-01-20T10:00:00Z",
    "location": "Training Center, Nairobi",
    "max_attendees": 30,
    "category": "workshop",
    "image": "<file>"
}
```

**Response:**
```json
{
    "id": 2,
    "title": "New Workshop",
    "description": "Learn new skills in this hands-on workshop",
    "date": "2025-01-20T10:00:00Z",
    "location": "Training Center, Nairobi",
    "created_by": 1,
    "max_attendees": 30,
    "is_active": true,
    "created_at": "2025-01-11T14:00:00Z",
    "updated_at": "2025-01-11T14:00:00Z",
    "category": "workshop",
    "image": "event_images/workshop_image.jpg"
}
```

### 10. Update Event (Admin Only)
**PUT/PATCH** `/api/events/{event_id}/update/`

**Description:** Update an event (admin only)

**Headers:**
```
Authorization: Bearer <admin_access_token>
```

**Request Body:**
```json
{
    "title": "Updated Workshop Title",
    "description": "Updated description",
    "max_attendees": 25
}
```

### 11. Delete Event (Admin Only)
**DELETE** `/api/events/{event_id}/delete/`

**Description:** Delete an event (admin only - soft delete)

**Headers:**
```
Authorization: Bearer <admin_access_token>
```

**Response:**
```
204 No Content
```

### 12. Get Event Statistics (Admin Only)
**GET** `/api/events/stats/`

**Description:** Get event statistics (admin only)

**Headers:**
```
Authorization: Bearer <admin_access_token>
```

**Response:**
```json
{
    "total_events": 15,
    "upcoming_events": 8,
    "past_events": 7,
    "events_by_category": {
        "workshop": 5,
        "networking": 4,
        "seminar": 3,
        "conference": 2,
        "social": 1
    },
    "total_rsvps": 45,
    "rsvps_by_status": {
        "going": 30,
        "maybe": 10,
        "not_going": 5
    }
}
```

## Event Categories

The following event categories are available:

- **`workshop`**: Hands-on learning sessions
- **`seminar`**: Educational presentations
- **`networking`**: Professional networking events
- **`conference`**: Large-scale conferences
- **`social`**: Social gatherings
- **`career`**: Career development events
- **`academic`**: Academic events
- **`other`**: Other types of events

## RSVP Statuses

The following RSVP statuses are available:

- **`going`**: User will attend the event
- **`maybe`**: User might attend the event
- **`not_going`**: User will not attend the event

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
// Get upcoming events
const getUpcomingEvents = async () => {
    const response = await fetch('/api/events/?time_filter=upcoming');
    return response.json();
};

// RSVP to an event
const rsvpToEvent = async (eventId, status, comment = '') => {
    const response = await fetch(`/api/events/${eventId}/rsvp/`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status, comment })
    });
    return response.json();
};

// Get user's events
const getUserEvents = async (type = 'all') => {
    const response = await fetch(`/api/events/my-events/?type=${type}`, {
        headers: {
            'Authorization': `Bearer ${accessToken}`
        }
    });
    return response.json();
};

// Get event attendees
const getEventAttendees = async (eventId) => {
    const response = await fetch(`/api/events/${eventId}/attendees/`);
    return response.json();
};
```

### Admin Usage

```javascript
// Create event
const createEvent = async (eventData) => {
    const formData = new FormData();
    Object.keys(eventData).forEach(key => {
        formData.append(key, eventData[key]);
    });
    
    const response = await fetch('/api/events/create/', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${adminToken}`
        },
        body: formData
    });
    return response.json();
};

// Update event
const updateEvent = async (eventId, eventData) => {
    const response = await fetch(`/api/events/${eventId}/update/`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${adminToken}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(eventData)
    });
    return response.json();
};

// Get event statistics
const getEventStats = async () => {
    const response = await fetch('/api/events/stats/', {
        headers: {
            'Authorization': `Bearer ${adminToken}`
        }
    });
    return response.json();
};
```

## Best Practices

1. **Filtering**: Use query parameters to filter events by category, date, and time
2. **Pagination**: The list endpoints support pagination for large numbers of events
3. **Capacity Management**: Events can have maximum attendees limits
4. **Soft Delete**: Events are soft deleted (marked as inactive) rather than hard deleted
5. **Image Upload**: Use multipart/form-data for event image uploads
6. **RSVP Management**: Users can update their RSVP status at any time
7. **Capacity Limits**: RSVPs respect event capacity limits
8. **Time Validation**: Event dates cannot be in the past
