from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

router = DefaultRouter()
# router.register(r'users', views.UserViewSet)

urlpatterns = [
    path('', include(router.urls)),
    
    # Authentication endpoints
    path('register/', views.UserRegistrationView.as_view(), name='user-register'),
    path('jwt/obtain/', views.CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('jwt/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # Password reset endpoints
    path('password-reset/', views.PasswordResetRequestView.as_view(), name='password-reset-request'),
    path('password-reset/confirm/', views.PasswordResetConfirmView.as_view(), name='password-reset-confirm'),
    
    # Profile endpoints
    path('profile/', views.UserProfileView.as_view(), name='user-profile'),
    path('profile/change-password/', views.ChangePasswordView.as_view(), name='change-password'),
    path('profile/upload-picture/', views.upload_profile_picture, name='upload-profile-picture'),
    path('profile/delete-picture/', views.delete_profile_picture, name='delete-profile-picture'),
    
    # User endpoints
    path('<int:id>/', views.UserDetailView.as_view(), name='user-detail'),
    
    # Admin endpoints
    path('list/', views.UserListView.as_view(), name='user-list'),
    path('admin/role/<int:user_id>/', views.AdminUserRoleView.as_view(), name='admin-user-role'),
]
