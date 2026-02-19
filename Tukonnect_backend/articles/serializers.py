from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Article, ArticleLike, ArticleBookmark, ArticleComment, ArticleCommentLike

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """Simplified user serializer for article authors"""
    full_name = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'full_name', 'profile_picture']
    
    def get_full_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip()


class ArticleCommentSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    like_count = serializers.ReadOnlyField()
    is_liked = serializers.SerializerMethodField()
    
    class Meta:
        model = ArticleComment
        fields = ['id', 'author', 'content', 'like_count', 'is_liked', 'created_at', 'updated_at']
        read_only_fields = ['author', 'created_at', 'updated_at']
    
    def get_is_liked(self, obj):
        request = self.context.get('request')
        if request and hasattr(request, 'user') and request.user and request.user.is_authenticated:
            return obj.likes.filter(user=request.user, is_liked=True).exists()
        return False


class ArticleSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    like_count = serializers.ReadOnlyField()
    comment_count = serializers.ReadOnlyField()
    is_liked = serializers.SerializerMethodField()
    is_bookmarked = serializers.SerializerMethodField()
    comments = ArticleCommentSerializer(many=True, read_only=True)
    
    class Meta:
        model = Article
        fields = [
            'id', 'title', 'content', 'excerpt', 'author', 'category', 
            'tags', 'featured_image', 'is_published', 'is_featured',
            'read_time', 'view_count', 'like_count', 'comment_count',
            'is_liked', 'is_bookmarked', 'comments', 'created_at', 
            'updated_at', 'published_at'
        ]
        read_only_fields = ['author', 'view_count', 'created_at', 'updated_at']
    
    def get_is_liked(self, obj):
        request = self.context.get('request')
        if request and hasattr(request, 'user') and request.user and request.user.is_authenticated:
            return obj.likes.filter(user=request.user, is_liked=True).exists()
        return False
    
    def get_is_bookmarked(self, obj):
        request = self.context.get('request')
        if request and hasattr(request, 'user') and request.user and request.user.is_authenticated:
            return obj.bookmarks.filter(user=request.user).exists()
        return False


class ArticleListSerializer(serializers.ModelSerializer):
    """Simplified serializer for article lists"""
    author = UserSerializer(read_only=True)
    like_count = serializers.ReadOnlyField()
    comment_count = serializers.ReadOnlyField()
    is_liked = serializers.SerializerMethodField()
    is_bookmarked = serializers.SerializerMethodField()
    
    class Meta:
        model = Article
        fields = [
            'id', 'title', 'excerpt', 'author', 'category', 'tags',
            'featured_image', 'read_time', 'view_count', 'like_count', 
            'comment_count', 'is_liked', 'is_bookmarked', 'published_at'
        ]
    
    def get_is_liked(self, obj):
        request = self.context.get('request')
        if request and hasattr(request, 'user') and request.user and request.user.is_authenticated:
            return obj.likes.filter(user=request.user, is_liked=True).exists()
        return False
    
    def get_is_bookmarked(self, obj):
        request = self.context.get('request')
        if request and hasattr(request, 'user') and request.user and request.user.is_authenticated:
            return obj.bookmarks.filter(user=request.user).exists()
        return False


class ArticleCreateUpdateSerializer(serializers.ModelSerializer):
    """Serializer for creating and updating articles"""
    
    class Meta:
        model = Article
        fields = [
            'title', 'content', 'excerpt', 'category', 'tags',
            'featured_image', 'is_published', 'is_featured', 'read_time'
        ]
    
    def create(self, validated_data):
        validated_data['author'] = self.context['request'].user
        return super().create(validated_data)


class ArticleLikeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ArticleLike
        fields = ['is_liked']
    
    def create(self, validated_data):
        article = self.context['article']
        user = self.context['request'].user
        
        like, created = ArticleLike.objects.get_or_create(
            article=article,
            user=user,
            defaults={'is_liked': validated_data['is_liked']}
        )
        
        if not created:
            like.is_liked = validated_data['is_liked']
            like.save()
        
        return like


class ArticleBookmarkSerializer(serializers.ModelSerializer):
    class Meta:
        model = ArticleBookmark
        fields = []
    
    def create(self, validated_data):
        article = self.context['article']
        user = self.context['request'].user
        
        bookmark, created = ArticleBookmark.objects.get_or_create(
            article=article,
            user=user
        )
        
        return bookmark


class ArticleCommentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ArticleComment
        fields = ['content', 'parent']
    
    def create(self, validated_data):
        validated_data['article'] = self.context['article']
        validated_data['author'] = self.context['request'].user
        return super().create(validated_data)


class ArticleCommentLikeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ArticleCommentLike
        fields = ['is_liked']
    
    def create(self, validated_data):
        comment = self.context['comment']
        user = self.context['request'].user
        
        like, created = ArticleCommentLike.objects.get_or_create(
            comment=comment,
            user=user,
            defaults={'is_liked': validated_data['is_liked']}
        )
        
        if not created:
            like.is_liked = validated_data['is_liked']
            like.save()
        
        return like
