# Tukonnect Backend

A Django REST API backend for the Tukonnect platform.

## Features

- Django REST Framework with JWT Authentication
- PostgreSQL Database Support
- WebSocket support for real-time chat
- Redis for caching and channels
- CORS support for frontend integration
- API documentation with Swagger/OpenAPI
- File upload support with Pillow
- Email notifications

## Setup

### Prerequisites

- Python 3.8+
- PostgreSQL
- Redis

### Installation

1. **Create and activate virtual environment:**
   ```bash
   python -m venv venv
   venv\Scripts\activate  # Windows
   source venv/bin/activate  # Linux/Mac
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure environment variables:**
   - Copy `.env` file and update the database credentials
   - Update `SECRET_KEY` and other sensitive settings

4. **Set up PostgreSQL database:**
   - Create a database named `tukonnect_db`
   - Update database credentials in `.env` file

5. **Run migrations:**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

6. **Create superuser:**
   ```bash
   python manage.py createsuperuser
   ```

7. **Run the server:**
   ```bash
   python manage.py runserver
   ```

## API Documentation

Once the server is running, you can access:
- Swagger UI: `http://localhost:8000/api/docs/`
- ReDoc: `http://localhost:8000/api/redoc/`
- Admin Panel: `http://localhost:8000/admin/`

## Project Structure

```
tukonnect_backend/
├── users/           # User management
├── notifications/   # Notification system
├── events/          # Event management
├── mentorships/     # Mentorship features
├── jobs/            # Job listings
├── forum/           # Discussion forum
├── chat/            # Real-time chat
└── tukonnect_backend/  # Main project settings
```

## Environment Variables

Key environment variables in `.env`:

- `SECRET_KEY`: Django secret key
- `DEBUG`: Debug mode (True/False)
- `DB_NAME`: PostgreSQL database name
- `DB_USER`: PostgreSQL username
- `DB_PASSWORD`: PostgreSQL password
- `DB_HOST`: PostgreSQL host
- `DB_PORT`: PostgreSQL port
- `REDIS_URL`: Redis connection URL
- `JWT_SECRET_KEY`: JWT signing key
- `MEDIA_ROOT`: Media files directory
- `MEDIA_URL`: Media files URL

## WebSocket Support

The application supports WebSocket connections for real-time chat functionality. WebSocket URLs follow the pattern:
`ws://localhost:8000/ws/chat/{room_name}/`

## Development

To add new features:

1. Create models in the appropriate app
2. Create serializers for API endpoints
3. Create viewsets or views
4. Add URL patterns
5. Run migrations
6. Update API documentation

## Testing

```bash
python manage.py test
```

## Deployment

For production deployment:

1. Set `DEBUG=False` in environment variables
2. Use a proper database (PostgreSQL recommended)
3. Set up proper static file serving
4. Configure proper CORS origins
5. Use environment-specific secret keys
6. Set up proper logging
