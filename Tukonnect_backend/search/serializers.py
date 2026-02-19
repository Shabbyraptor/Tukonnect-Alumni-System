from rest_framework import serializers


class SearchResultSerializer(serializers.Serializer):
    """
    Serializer for search results
    """
    type = serializers.CharField()
    id = serializers.IntegerField()
    title = serializers.CharField()
    description = serializers.CharField()
    url = serializers.CharField()
    created_at = serializers.DateTimeField()
    author_name = serializers.CharField(allow_null=True)
    category_display = serializers.CharField(allow_null=True)
