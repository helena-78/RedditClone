from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from .models import Post


class PostTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.post = Post.objects.create(content="Hello world!")

    def test_anonymous_username(self):
        response = self.client.post(
            "/api/posts/",
            {
                "content": "Test content",
                "title": "Test title",
                "username": ""
            },
            format="multipart"
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["username"], "Anonymous")

    def test_like_post(self):
        response = self.client.patch(f"/api/posts/{self.post.id}/like/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.post.refresh_from_db()
        self.assertEqual(self.post.likes, 1)

    def test_dislike_post(self):
        response = self.client.patch(f"/api/posts/{self.post.id}/dislike/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.post.refresh_from_db()
        self.assertEqual(self.post.dislikes, 1)
