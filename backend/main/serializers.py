from rest_framework import serializers
from .models import Post


class PostSerializer(serializers.ModelSerializer):
    username = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = Post
        fields = ['id', 'username', 'content', 'likes', 'dislikes']


    def validate_username(self, value):
        # Replace empty username with 'Anonymous'
        return value if value.strip() else "Anonymous"

    def create(self, validated_data):
<<<<<<< HEAD
        if not validated_data.get("username") or not validated_data["username"].strip():
            validated_data["username"] = "Anonymous"
        return super().create(validated_data)
=======
        if not validated_data.get('username'):
            validated_data['username'] = "Anonymous"
        return super().create(validated_data)
>>>>>>> main
