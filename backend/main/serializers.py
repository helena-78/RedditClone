from rest_framework import serializers
from .models import Post

class PostSerializer(serializers.ModelSerializer):
    class Meta:
        model = Post
        fields = ['id', 'username', 'title', 'content', 'likes', 'dislikes']

    def validate_username(self, value):
        # Replace empty username with 'Anonymous'
        return value if value.strip() else "Anonymous"

    def create(self, validated_data):
        if not validated_data.get('username'):
            validated_data['username'] = "Anonymous"
        return super().create(validated_data)