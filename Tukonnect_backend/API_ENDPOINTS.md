# Tukonnect API Endpoints

## Authentication Endpoints

### 1. User Registration
**POST** `/api/auth/register/`

**Request Body:**
```json
{
    "username": "johndoe",
    "email": "john@example.com",
    "password": "securepassword123",
    "password_confirm": "securepassword123",
    "first_name": "John",
    "last_name": "Doe",
    "role": "student",
    "graduation_year": 2025,
    "faculty": "Computer Science",
    "industry": "Technology",
    "location": "Nairobi, Kenya",
    "bio": "Computer Science student passionate about AI"
}
```

**Response:**
```json
{
    "message": "User registered successfully",
    "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "user": {
        "id": 1,
        "username": "johndoe",
        "email": "john@example.com",
        "first_name": "John",
        "last_name": "Doe",
        "role": "student",
        "graduation_year": 2025,
        "faculty": "Computer Science",
        "industry": "Technology",
        "location": "Nairobi, Kenya",
        "bio": "Computer Science student passionate about AI"
    }
}
```

### 2. User Login (JWT Obtain)
**POST** `/api/auth/jwt/obtain/`

**Request Body:**
```json
{
    "username": "johndoe",
    "password": "securepassword123"
}
```

**Response:**
```json
{
    "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "user": {
        "id": 1,
        "username": "johndoe",
        "email": "john@example.com",
        "first_name": "John",
        "last_name": "Doe",
        "role": "student",
        "graduation_year": 2025,
        "faculty": "Computer Science",
        "industry": "Technology",
        "location": "Nairobi, Kenya",
        "bio": "Computer Science student passionate about AI"
    }
}
```

### 3. JWT Token Refresh
**POST** `/api/auth/jwt/refresh/`

**Request Body:**
```json
{
    "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

**Response:**
```json
{
    "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

### 4. Get/Update User Profile
**GET/PUT/PATCH** `/api/auth/profile/`

**Headers:**
```
Authorization: Bearer <access_token>
```

**GET Response:**
```json
{
    "id": 1,
    "username": "johndoe",
    "email": "john@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "full_name": "John Doe",
    "role": "student",
    "graduation_year": 2025,
    "faculty": "Computer Science",
    "industry": "Technology",
    "location": "Nairobi, Kenya",
    "bio": "Computer Science student passionate about AI",
    "profile_picture": null,
    "profile_picture_url": null,
    "date_joined": "2025-01-11T10:30:00Z",
    "created_at": "2025-01-11T10:30:00Z",
    "updated_at": "2025-01-11T10:30:00Z"
}
```

**PUT/PATCH Request Body:**
```json
{
    "email": "john.updated@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "role": "student",
    "graduation_year": 2025,
    "faculty": "Computer Science",
    "industry": "Technology",
    "location": "Nairobi, Kenya",
    "bio": "Updated bio"
}
```

### 5. Upload Profile Picture
**POST** `/api/auth/profile/upload-picture/`

**Headers:**
```
Authorization: Bearer <access_token>
Content-Type: multipart/form-data
```

**Request Body:**
```
profile_picture: <file>
```

**Response:**
```json
{
    "message": "Profile picture uploaded successfully",
    "user": {
        "id": 1,
        "username": "johndoe",
        "profile_picture_url": "http://localhost:8000/media/profile_pictures/profile.jpg"
    }
}
```

### 6. Delete Profile Picture
**DELETE** `/api/auth/profile/delete-picture/`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response:**
```json
{
    "message": "Profile picture deleted successfully"
}
```

### 7. Change Password
**POST** `/api/auth/profile/change-password/`

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
    "old_password": "oldpassword123",
    "new_password": "newpassword123",
    "new_password_confirm": "newpassword123"
}
```

**Response:**
```json
{
    "message": "Password changed successfully"
}
```

### 8. List Users (Admin Only)
**GET** `/api/auth/list/`

**Headers:**
```
Authorization: Bearer <admin_access_token>
```

**Query Parameters:**
- `search`: Search by username, email, first_name, last_name
- `role`: Filter by role (student, alumni, admin)

**Example:**
```
GET /api/auth/list/?search=john&role=student
```

**Response:**
```json
{
    "count": 1,
    "next": null,
    "previous": null,
    "results": [
        {
            "id": 1,
            "username": "johndoe",
            "email": "john@example.com",
            "first_name": "John",
            "last_name": "Doe",
            "full_name": "John Doe",
            "role": "student",
            "graduation_year": 2025,
            "faculty": "Computer Science",
            "industry": "Technology",
            "location": "Nairobi, Kenya",
            "is_active": true,
            "date_joined": "2025-01-11T10:30:00Z",
            "profile_picture_url": null
        }
    ]
}
```

## User Model Fields

### Required Fields:
- `username`: Unique username
- `email`: Unique email address
- `password`: User password
- `first_name`: User's first name
- `last_name`: User's last name

### Optional Fields:
- `role`: User role (student, alumni, admin) - defaults to 'student'
- `graduation_year`: Year of graduation (for students/alumni)
- `faculty`: Faculty or department
- `industry`: Industry or field of work
- `location`: Current location
- `bio`: User biography
- `profile_picture`: Profile picture image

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
