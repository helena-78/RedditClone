from rest_framework import serializers
from .models import Post


class PostSerializer(serializers.ModelSerializer):
    #username = serializers.CharField(required=False, allow_blank=True)
    author = serializers.ReadOnlyField(source='author.username')

    class Meta:
        model = Post
        fields = ["id", "author", "title", "content", "image", "likes", "dislikes", "status"]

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

class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)

    def validate_current_password(self, value):
        user = self.context['request'].user
        if not user.check_password(value):
            raise serializers.ValidationError("Current password is incorrect.")
        return value

    def validate_new_password(self, value):
        # Можно добавить любую проверку пароля, например минимальная длина уже есть
        if len(value) < 8:
            raise serializers.ValidationError("New password must be at least 8 characters long.")
        return value

    def save(self, **kwargs):
        user = self.context['request'].user
        new_password = self.validated_data['new_password']
        user.set_password(new_password)
        user.save()
        return user