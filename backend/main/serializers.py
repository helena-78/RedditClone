from rest_framework import serializers
from .models import Post


class PostSerializer(serializers.ModelSerializer):
    #username = serializers.CharField(required=False, allow_blank=True)
    author = serializers.ReadOnlyField(source='author.username')

    class Meta:
        model = Post
        fields = ["id", "author", "title", "content", "image", "likes", "dislikes"]

    def validate_username(self, value):
        # Replace empty username with 'Anonymous'
        return value if value.strip() else "Anonymous"

    def validate_image(self, value):
        max_size = 2 * 1024 * 1024  # 2 MB
        if value and value.size > max_size:
            raise serializers.ValidationError(
                "Image is too large. Maximum size is 2MB."
            )
        return value

    def validate(self, data):
        if not data.get("content") and not data.get("image"):
            raise serializers.ValidationError("Post must have either text or image.")
        return data

    # def create(self, validated_data):
    #     if not validated_data.get("username") or not validated_data["username"].strip():
    #         validated_data["username"] = "Anonymous"
    #     return super().create(validated_data)
