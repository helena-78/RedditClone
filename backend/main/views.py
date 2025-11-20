from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Post, Vote
from .serializers import PostSerializer, ChangePasswordSerializer, RegisterSerializer
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework import status
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from django.contrib.auth.models import User
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework import status
from rest_framework import serializers
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from django.db import models
from html import escape
from channels.layers import get_channel_layer
from asgiref.sync import async_to_sync
from django.http import HttpResponse

from .metrics import get_metrics, posts_created_total, users_registered_total


class PostViewSet(viewsets.ModelViewSet):
    serializer_class = PostSerializer
    parser_classes = (JSONParser, MultiPartParser, FormParser)
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        user = self.request.user
        if user.is_authenticated:
            return Post.objects.filter(
                models.Q(status="public") | models.Q(author=user)
            )
        else:
            return Post.objects.filter(status="public")

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    def create(self, request, *args, **kwargs):
        """Create a new post and broadcast to WebSocket"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)

        # Increment posts created counter
        posts_created_total.inc()
        
        # Broadcast new post to WebSocket
        self.broadcast_new_post(serializer.instance)
        
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def destroy(self, request, *args, **kwargs):
        """Delete a post and broadcast to WebSocket"""
        instance = self.get_object()
        
        # Only the author can delete
        if instance.author != request.user:
            return Response(
                {'error': 'You do not have permission to delete this post.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        post_id = instance.id
        self.perform_destroy(instance)
        
        # Broadcast deletion to WebSocket
        self.broadcast_post_delete(post_id)
        
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated])
    def vote(self, request, pk=None):
        post = self.get_object()
        user = request.user
        value = request.data.get("value")

        if value not in ["1", "-1", 1, -1]:
            return Response(
                {"detail": "Invalid vote value. Use 1 for like or -1 for dislike."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        value = int(value)
        vote, created = Vote.objects.get_or_create(
            user=user, post=post, defaults={"value": value}
        )

        if not created and vote.value == value:
            vote.delete()
            message = "Vote removed."
        else:
            vote.value = value
            vote.save()
            message = "Vote updated." if not created else "Vote added."

        # Broadcast post update to WebSocket
        self.broadcast_post_update(post)

        return Response(
            {"message": message, "likes": post.likes, "dislikes": post.dislikes}
        )

    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated])
    def toggle_privacy(self, request, pk=None):
        post = self.get_object()
        if post.author != request.user:
            return Response(
                {"detail": "You can only change privacy of your own posts."},
                status=status.HTTP_403_FORBIDDEN,
            )

        post.status = "private" if post.status == "public" else "public"
        post.save()

        # Broadcast post update to WebSocket
        self.broadcast_post_update(post)

        return Response({"status": post.status})

    # WebSocket broadcast methods
    def broadcast_new_post(self, post):
        """Broadcast new post creation to all connected WebSocket clients"""
        channel_layer = get_channel_layer()
        serializer = self.get_serializer(post)
        
        try:
            async_to_sync(channel_layer.group_send)(
                'post_posts',  # Must match room_group_name in consumer
                {
                    'type': 'post_event',
                    'event': 'new_post',
                    'post': serializer.data,
                }
            )
            print(f"✅ Broadcasted new post: {post.id}")
        except Exception as e:
            print(f"❌ Error broadcasting new post: {e}")

    def broadcast_post_update(self, post):
        """Broadcast post update (likes, dislikes, privacy) to WebSocket clients"""
        channel_layer = get_channel_layer()
        serializer = self.get_serializer(post)
        
        try:
            async_to_sync(channel_layer.group_send)(
                'post_posts',
                {
                    'type': 'post_event',
                    'event': 'post_update',
                    'post': serializer.data,
                }
            )
            print(f"✅ Broadcasted post update: {post.id}")
        except Exception as e:
            print(f"❌ Error broadcasting post update: {e}")

    def broadcast_post_delete(self, post_id):
        """Broadcast post deletion to WebSocket clients"""
        channel_layer = get_channel_layer()
        
        try:
            async_to_sync(channel_layer.group_send)(
                'post_posts',
                {
                    'type': 'post_event',
                    'event': 'post_delete',
                    'post_id': post_id,
                }
            )
            print(f"✅ Broadcasted post deletion: {post_id}")
        except Exception as e:
            print(f"❌ Error broadcasting post deletion: {e}")


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):

        response = super().create(request, *args, **kwargs)

        # Increment users registered counter
        users_registered_total.inc()

        return response


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")

        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response({"error": "Invalid username or password"}, status=400)

        if not user.check_password(password):
            return Response({"error": "Invalid username or password"}, status=400)

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "username": user.username,
            }
        )


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(
            data=request.data, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {"detail": "Password updated successfully."}, status=status.HTTP_200_OK
        )

def metrics_view(request):
    """
    Expose Prometheus metrics at /metrics endpoint
    """
    metrics_data = get_metrics()
    return HttpResponse(
        metrics_data,
        content_type='text/plain; version=0.0.4; charset=utf-8'
    )