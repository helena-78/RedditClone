from rest_framework import serializers
from .models import Post
import html
from django.contrib.auth.models import User
import bleach


class PostSerializer(serializers.ModelSerializer):
    author_display = serializers.SerializerMethodField()
    author = serializers.ReadOnlyField(source="author.username")

    class Meta:
        model = Post
        fields = [
            "id",
            "author",
            "author_display",
            "title",
            "content",
            "image",
            "likes",
            "dislikes",
            "is_anonymous",
            "created_at",
            "status",
        ]
        read_only_fields = ["author", "author_display", "created_at"]

    def get_author_display(self, obj):
        """Return 'Anonymous' for anonymous posts, otherwise username"""
        if obj.is_anonymous:
            return "Anonymous"
        return obj.author.username

    def validate_title(self, value):
        return bleach.clean(value, strip=True)

    def validate_content(self, value):
        allowed_tags = ["b", "i", "u", "em", "strong", "p", "br", "ul", "ol", "li", "a"]
        allowed_attrs = {"a": ["href", "title"], "img": ["src", "alt", "title"]}
        return bleach.clean(
            value, tags=allowed_tags, attributes=allowed_attrs, strip=True
        )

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


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ["username", "password"]

    def create(self, validated_data):
        user = User(username=html.escape(validated_data["username"]))
        user.set_password(validated_data["password"])
        user.save()
        return user


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)

    def validate_current_password(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Current password is incorrect.")
        return value

    def validate_new_password(self, value):
        if len(value) < 8:
            raise serializers.ValidationError(
                "New password must be at least 8 characters long."
            )
        return value

    def save(self, **kwargs):
        user = self.context["request"].user
        new_password = self.validated_data["new_password"]
        user.set_password(new_password)
        user.save()
        return user
