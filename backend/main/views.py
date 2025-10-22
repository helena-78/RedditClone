from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Post, Vote
from .serializers import PostSerializer, ChangePasswordSerializer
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


class PostViewSet(viewsets.ModelViewSet):
    # queryset = Post.objects.all()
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

    # def create(self, request, *args, **kwargs):
    #     serializer = self.get_serializer(data=request.data)
    #     if serializer.is_valid():
    #         serializer.save()
    #         return Response(serializer.data, status=status.HTTP_201_CREATED)
    #     return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=["post"], permission_classes=[IsAuthenticated])
    def vote(self, request, pk=None):
        post = self.get_object()
        user = request.user
        value = request.data.get("value")
        # print("Vote data:", request.data)
        # print("User:", user)
        # print("Post:", post.id)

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
        return Response({"status": post.status})


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ["username", "password"]

    def create(self, validated_data):
        user = User(username=validated_data["username"])
        user.set_password(validated_data["password"])
        user.save()
        return user


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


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
