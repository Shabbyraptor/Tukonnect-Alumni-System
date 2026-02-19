from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Q
from django.core.paginator import Paginator

from users.models import User
from jobs.models import Job
from events.models import Event
from forum.models import Thread


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def search_all(request):
    """
    Search across all content types
    """
    query = request.GET.get('q', '').strip()
    if not query:
        return Response({
            'results': [],
            'total_results': 0,
            'current_page': 1,
            'total_pages': 1,
            'has_next': False,
            'has_previous': False
        })
    
    # Search users
    users = User.objects.filter(
        Q(first_name__icontains=query) |
        Q(last_name__icontains=query) |
        Q(username__icontains=query) |
        Q(email__icontains=query) |
        Q(bio__icontains=query) |
        Q(faculty__icontains=query) |
        Q(industry__icontains=query)
    ).distinct()[:5]
    
    # Search jobs
    jobs = Job.objects.filter(
        Q(title__icontains=query) |
        Q(description__icontains=query) |
        Q(company__icontains=query) |
        Q(location__icontains=query)
    ).distinct()[:5]
    
    # Search events
    events = Event.objects.filter(
        Q(title__icontains=query) |
        Q(description__icontains=query) |
        Q(location__icontains=query)
    ).distinct()[:5]
    
    # Search forum threads
    forum_threads = Thread.objects.filter(
        Q(title__icontains=query) |
        Q(description__icontains=query)
    ).distinct()[:5]
    
    # Combine results
    results = []
    
    # Add users
    for user in users:
        results.append({
            'type': 'user',
            'id': user.id,
            'title': f"{user.first_name} {user.last_name}".strip() or user.username,
            'description': user.bio or f"{user.role} at {user.faculty}" if user.faculty else user.role,
            'url': f"/profile/{user.id}",
            'created_at': user.date_joined,
            'author_name': None,
            'category_display': user.role.title() if user.role else 'User',
            'profile_picture_url': user.profile_picture.url if user.profile_picture else None,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'username': user.username,
            'role': user.role,
            'faculty': user.faculty,
            'industry': user.industry,
            'bio': user.bio
        })
    
    # Add jobs
    for job in jobs:
        results.append({
            'type': 'job',
            'id': job.id,
            'title': job.title,
            'description': job.description[:200] + '...' if len(job.description) > 200 else job.description,
            'url': f"/jobs/{job.id}",
            'created_at': job.created_at,
            'author_name': job.company,
            'category_display': job.get_employment_type_display(),
            'company': job.company,
            'location': job.location,
            'employment_type_display': job.get_employment_type_display(),
            'experience_level_display': job.get_experience_level_display(),
            'salary_min': job.salary_min,
            'salary_max': job.salary_max,
            'is_remote': job.is_remote
        })
    
    # Add events
    for event in events:
        results.append({
            'type': 'event',
            'id': event.id,
            'title': event.title,
            'description': event.description[:200] + '...' if len(event.description) > 200 else event.description,
            'url': f"/events/{event.id}",
            'created_at': event.created_at,
            'author_name': event.organizer.first_name + ' ' + event.organizer.last_name if event.organizer else 'Unknown',
            'category_display': event.get_category_display(),
            'start_date': event.start_date,
            'location': event.location,
            'attendee_count': event.attendee_count
        })
    
    # Add forum threads
    for thread in forum_threads:
        results.append({
            'type': 'forum',
            'id': thread.id,
            'title': thread.title,
            'description': thread.description[:200] + '...' if len(thread.description) > 200 else thread.description,
            'url': f"/forum/threads/{thread.id}",
            'created_at': thread.created_at,
            'author_name': thread.created_by.first_name + ' ' + thread.created_by.last_name if thread.created_by else 'Unknown',
            'category_display': thread.get_category_display(),
            'reply_count': thread.post_count
        })
    
    # Sort by relevance (created_at for now)
    results.sort(key=lambda x: x['created_at'], reverse=True)
    
    return Response({
        'results': results,
        'total_results': len(results),
        'current_page': 1,
        'total_pages': 1,
        'has_next': False,
        'has_previous': False
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def search_users(request):
    """
    Search users specifically
    """
    query = request.GET.get('q', '').strip()
    if not query:
        return Response({'results': [], 'total_results': 0})
    
    users = User.objects.filter(
        Q(first_name__icontains=query) |
        Q(last_name__icontains=query) |
        Q(username__icontains=query) |
        Q(email__icontains=query) |
        Q(bio__icontains=query) |
        Q(faculty__icontains=query) |
        Q(industry__icontains=query)
    ).distinct().order_by('-date_joined')
    
    # Pagination
    page = int(request.GET.get('page', 1))
    paginator = Paginator(users, 10)
    page_obj = paginator.get_page(page)
    
    results = []
    for user in page_obj:
        results.append({
            'id': user.id,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'username': user.username,
            'email': user.email,
            'role': user.role,
            'faculty': user.faculty,
            'industry': user.industry,
            'bio': user.bio,
            'profile_picture_url': user.profile_picture.url if user.profile_picture else None,
            'date_joined': user.date_joined
        })
    
    return Response({
        'results': results,
        'total_results': paginator.count,
        'current_page': page,
        'total_pages': paginator.num_pages,
        'has_next': page_obj.has_next(),
        'has_previous': page_obj.has_previous()
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def search_jobs(request):
    """
    Search jobs specifically
    """
    query = request.GET.get('q', '').strip()
    if not query:
        return Response({'results': [], 'total_results': 0})
    
    jobs = Job.objects.filter(
        Q(title__icontains=query) |
        Q(description__icontains=query) |
        Q(company__icontains=query) |
        Q(location__icontains=query)
    ).distinct().order_by('-created_at')
    
    # Pagination
    page = int(request.GET.get('page', 1))
    paginator = Paginator(jobs, 10)
    page_obj = paginator.get_page(page)
    
    results = []
    for job in page_obj:
        results.append({
            'id': job.id,
            'title': job.title,
            'description': job.description,
            'company': job.company,
            'location': job.location,
            'employment_type': job.employment_type,
            'employment_type_display': job.employment_type_display,
            'experience_level': job.experience_level,
            'experience_level_display': job.experience_level_display,
            'salary_min': job.salary_min,
            'salary_max': job.salary_max,
            'is_remote': job.is_remote,
            'created_at': job.created_at,
            'deadline': job.deadline
        })
    
    return Response({
        'results': results,
        'total_results': paginator.count,
        'current_page': page,
        'total_pages': paginator.num_pages,
        'has_next': page_obj.has_next(),
        'has_previous': page_obj.has_previous()
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def search_events(request):
    """
    Search events specifically
    """
    query = request.GET.get('q', '').strip()
    if not query:
        return Response({'results': [], 'total_results': 0})
    
    events = Event.objects.filter(
        Q(title__icontains=query) |
        Q(description__icontains=query) |
        Q(location__icontains=query)
    ).distinct().order_by('-created_at')
    
    # Pagination
    page = int(request.GET.get('page', 1))
    paginator = Paginator(events, 10)
    page_obj = paginator.get_page(page)
    
    results = []
    for event in page_obj:
        results.append({
            'id': event.id,
            'title': event.title,
            'description': event.description,
            'start_date': event.start_date,
            'end_date': event.end_date,
            'location': event.location,
            'category': event.category,
            'category_display': event.get_category_display(),
            'attendee_count': event.attendees_count(),
            'created_at': event.created_at,
            'organizer': event.organizer.first_name + ' ' + event.organizer.last_name if event.organizer else 'Unknown'
        })
    
    return Response({
        'results': results,
        'total_results': paginator.count,
        'current_page': page,
        'total_pages': paginator.num_pages,
        'has_next': page_obj.has_next(),
        'has_previous': page_obj.has_previous()
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def search_forum(request):
    """
    Search forum threads specifically
    """
    query = request.GET.get('q', '').strip()
    if not query:
        return Response({'results': [], 'total_results': 0})
    
    threads = Thread.objects.filter(
        Q(title__icontains=query) |
        Q(description__icontains=query)
    ).distinct().order_by('-created_at')
    
    # Pagination
    page = int(request.GET.get('page', 1))
    paginator = Paginator(threads, 10)
    page_obj = paginator.get_page(page)
    
    results = []
    for thread in page_obj:
        results.append({
            'id': thread.id,
            'title': thread.title,
            'description': thread.description,
            'category': thread.category,
            'category_display': thread.get_category_display(),
            'reply_count': thread.post_count,
            'created_at': thread.created_at,
            'author_name': thread.created_by.first_name + ' ' + thread.created_by.last_name if thread.created_by else 'Unknown'
        })
    
    return Response({
        'results': results,
        'total_results': paginator.count,
        'current_page': page,
        'total_pages': paginator.num_pages,
        'has_next': page_obj.has_next(),
        'has_previous': page_obj.has_previous()
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def search_topics(request):
    """
    Search topics/tags (placeholder for now)
    """
    query = request.GET.get('q', '').strip()
    if not query:
        return Response({'results': [], 'total_results': 0})
    
    # For now, return empty results as we don't have a topics model yet
    # This can be expanded when we add tags/topics functionality
    return Response({
        'results': [],
        'total_results': 0,
        'current_page': 1,
        'total_pages': 1,
        'has_next': False,
        'has_previous': False
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def search_suggestions(request):
    """
    Get search suggestions/autocomplete
    """
    query = request.GET.get('q', '').strip()
    if not query or len(query) < 2:
        return Response({'suggestions': []})
    
    suggestions = []
    
    # Get user suggestions
    users = User.objects.filter(
        Q(first_name__icontains=query) |
        Q(last_name__icontains=query) |
        Q(username__icontains=query)
    )[:3]
    
    for user in users:
        suggestions.append({
            'type': 'user',
            'text': f"{user.first_name} {user.last_name}".strip() or user.username,
            'url': f"/profile/{user.id}"
        })
    
    # Get job title suggestions
    jobs = Job.objects.filter(title__icontains=query)[:3]
    for job in jobs:
        suggestions.append({
            'type': 'job',
            'text': job.title,
            'url': f"/jobs/{job.id}"
        })
    
    # Get event title suggestions
    events = Event.objects.filter(title__icontains=query)[:3]
    for event in events:
        suggestions.append({
            'type': 'event',
            'text': event.title,
            'url': f"/events/{event.id}"
        })
    
    return Response({'suggestions': suggestions})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def search_history(request):
    """
    Get user's search history
    """
    # For now, return empty as we don't have search history model yet
    return Response({'history': []})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def save_search_history(request):
    """
    Save search query to user's history
    """
    query = request.data.get('query', '').strip()
    if query:
        # For now, just return success as we don't have search history model yet
        pass
    
    return Response({'status': 'success'})