from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth import authenticate
from django.contrib.auth.hashers import check_password
from django.db.models import Q
from django.core.mail import send_mail
from django.conf import settings
from django.utils.crypto import get_random_string
from django.utils import timezone
from datetime import timedelta
import hashlib
from .models import User
from .serializers import (
    UserRegistrationSerializer,
    UserLoginSerializer,
    UserProfileSerializer,
    UserListSerializer,
    ChangePasswordSerializer,
    PasswordResetRequestSerializer,
    PasswordResetConfirmSerializer
)


class CustomTokenObtainPairView(TokenObtainPairView):
    """
    Custom JWT token obtain view with additional user data
    """
    def post(self, request, *args, **kwargs):
        serializer = UserLoginSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.validated_data['user']
            refresh = RefreshToken.for_user(user)
            
            return Response({
                'refresh': str(refresh),
                'access': str(refresh.access_token),
                'user': UserProfileSerializer(user, context={'request': request}).data
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserRegistrationView(APIView):
    """
    User registration endpoint
    """
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            refresh = RefreshToken.for_user(user)
            
            return Response({
                'message': 'User registered successfully',
                'refresh': str(refresh),
                'access': str(refresh.access_token),
                'user': UserProfileSerializer(user, context={'request': request}).data
            }, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserProfileView(generics.RetrieveUpdateAPIView):
    """
    Retrieve and update user profile
    """
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_object(self):
        return self.request.user
    
    def get_serializer_context(self):
        """
        Ensure the request context is passed to the serializer
        """
        context = super().get_serializer_context()
        context['request'] = self.request
        return context


class UserListView(generics.ListAPIView):
    """
    List all users (admin only)
    """
    serializer_class = UserListSerializer
    permission_classes = [permissions.IsAdminUser]
    queryset = User.objects.all().order_by('-date_joined')
    
    def get_queryset(self):
        queryset = User.objects.all().order_by('-date_joined')
        
        # Add search functionality
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                Q(username__icontains=search) |
                Q(first_name__icontains=search) |
                Q(last_name__icontains=search) |
                Q(email__icontains=search)
            )
        
        # Filter by role
        role = self.request.query_params.get('role', None)
        if role:
            queryset = queryset.filter(role=role)
        
        return queryset


class UserDetailView(generics.RetrieveAPIView):
    """
    Retrieve a specific user by ID (authenticated users only)
    """
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]
    queryset = User.objects.all()
    lookup_field = 'id'
    
    def get_serializer_context(self):
        """
        Ensure the request context is passed to the serializer
        """
        context = super().get_serializer_context()
        context['request'] = self.request
        return context


class ChangePasswordView(APIView):
    """
    Change user password
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            user = request.user
            user.set_password(serializer.validated_data['new_password'])
            user.save()
            
            return Response({
                'message': 'Password changed successfully'
            }, status=status.HTTP_200_OK)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def upload_profile_picture(request):
    """
    Upload profile picture
    """
    if 'profile_picture' not in request.FILES:
        return Response({
            'error': 'No profile picture provided'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    user = request.user
    user.profile_picture = request.FILES['profile_picture']
    user.save()
    
    serializer = UserProfileSerializer(user, context={'request': request})
    return Response({
        'message': 'Profile picture uploaded successfully',
        'user': serializer.data
    }, status=status.HTTP_200_OK)


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def delete_profile_picture(request):
    """
    Delete profile picture
    """
    user = request.user
    if user.profile_picture:
        user.profile_picture.delete()
        user.profile_picture = None
        user.save()
        
        return Response({
            'message': 'Profile picture deleted successfully'
        }, status=status.HTTP_200_OK)
    
    return Response({
        'error': 'No profile picture to delete'
    }, status=status.HTTP_400_BAD_REQUEST)


class AdminUserRoleView(APIView):
    """
    Admin endpoint to manage user roles (superuser only)
    """
    permission_classes = [permissions.IsAdminUser]
    
    def patch(self, request, user_id):
        """
        Update user role - only superusers can assign admin roles
        """
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({
                'error': 'User not found'
            }, status=status.HTTP_404_NOT_FOUND)
        
        new_role = request.data.get('role')
        if not new_role:
            return Response({
                'error': 'Role is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Validate role choices
        valid_roles = ['student', 'alumni', 'admin']
        if new_role not in valid_roles:
            return Response({
                'error': f'Invalid role. Must be one of: {", ".join(valid_roles)}'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Update user role
        user.role = new_role
        user.save()
        
        serializer = UserProfileSerializer(user, context={'request': request})
        return Response({
            'message': f'User role updated to {new_role}',
            'user': serializer.data
        }, status=status.HTTP_200_OK)


class PasswordResetRequestView(APIView):
    """
    Request password reset - send reset token to email
    """
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            user = User.objects.get(email=email)
            
            # Generate reset token
            token = get_random_string(32)
            user.reset_token = token
            user.reset_token_expires = timezone.now() + timedelta(hours=1)  # Token expires in 1 hour
            user.save()
            
            # Send email (in development, we'll just return the token)
            if settings.DEBUG:
                # In development, return the token for testing
                return Response({
                    'message': 'Password reset token generated. In development, use this token:',
                    'token': token,
                    'expires_at': user.reset_token_expires.isoformat()
                }, status=status.HTTP_200_OK)
            else:
                # In production, send actual email
                try:
                    send_mail(
                        'Password Reset Request - Tukonnect',
                        f'Your password reset token is: {token}\n\nThis token will expire in 1 hour.',
                        settings.DEFAULT_FROM_EMAIL,
                        [email],
                        fail_silently=False,
                    )
                    return Response({
                        'message': 'Password reset instructions sent to your email'
                    }, status=status.HTTP_200_OK)
                except Exception as e:
                    return Response({
                        'error': 'Failed to send email. Please try again later.'
                    }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PasswordResetConfirmView(APIView):
    """
    Confirm password reset with token
    """
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        if serializer.is_valid():
            token = serializer.validated_data['token']
            new_password = serializer.validated_data['new_password']
            
            try:
                user = User.objects.get(reset_token=token)
                
                # Check if token is expired
                if user.reset_token_expires < timezone.now():
                    return Response({
                        'error': 'Reset token has expired. Please request a new one.'
                    }, status=status.HTTP_400_BAD_REQUEST)
                
                # Update password and clear reset token
                user.set_password(new_password)
                user.reset_token = None
                user.reset_token_expires = None
                user.save()
                
                return Response({
                    'message': 'Password reset successfully'
                }, status=status.HTTP_200_OK)
                
            except User.DoesNotExist:
                return Response({
                    'error': 'Invalid reset token'
                }, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)