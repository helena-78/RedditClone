from django.test import TestCase
from rest_framework.test import APIClient, APITestCase
from rest_framework import status
from django.contrib.auth.models import User
from .models import Post


class PostTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username="testuser", password="testpass123"
        )
        self.other_user = User.objects.create_user(
            username="other", password="otherpass"
        )
        self.post = Post.objects.create(
            author=self.user, title="Test Post", content="Hello world!"
        )

        # Get JWT token and set credentials
        response = self.client.post(
            "/api/login/",
            {"username": "testuser", "password": "testpass123"},
            format="json",
        )
        self.token = response.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {self.token}")

    def get_jwt_token(self, username, password):
        """Helper method to get JWT token"""
        response = self.client.post(
            "/api/login/", {"username": username, "password": password}, format="json"
        )
        return response.data["access"]

    # ---------- Post creation ----------
    def test_create_post_authenticated(self):
        # Already authenticated via setUp, no need to login again
        data = {"title": "New post", "content": "Some content"}
        response = self.client.post("/api/posts/", data, format="multipart")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["author"], "testuser")

    def test_create_post_unauthenticated(self):
        # Create a fresh client without authentication
        unauthenticated_client = APIClient()
        data = {"title": "Anon post", "content": "Should fail"}
        response = unauthenticated_client.post("/api/posts/", data, format="multipart")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_create_post_requires_content_or_image(self):
        # Already authenticated via setUp
        data = {"title": "Empty post"}  # no content or image
        response = self.client.post("/api/posts/", data, format="multipart")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("Post must have either text or image.", str(response.data))

    # ---------- Privacy toggle ----------
    def test_toggle_privacy_by_author(self):
        # Already authenticated as testuser via setUp
        response = self.client.post(f"/api/posts/{self.post.id}/toggle_privacy/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.post.refresh_from_db()
        self.assertEqual(self.post.status, "private")

    def test_toggle_privacy_by_non_author_forbidden(self):
        # Authenticate as the other user
        other_token = self.get_jwt_token("other", "otherpass")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {other_token}")

        response = self.client.post(f"/api/posts/{self.post.id}/toggle_privacy/")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_post_string_representation(self):
        post = Post.objects.create(author=self.user, title="String Test", content="x")
        self.assertIn("testuser: String Test", str(post))


class AuthTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username="user1", password="password123")

    # ---------- Register ----------
    def test_register_user(self):
        data = {"username": "newuser", "password": "strongpass123"}
        response = self.client.post("/api/register/", data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(username="newuser").exists())

    def test_register_weak_password(self):
        data = {"username": "weakuser", "password": "123"}
        response = self.client.post("/api/register/", data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    # ---------- Login ----------
    def test_login_valid_user(self):
        data = {"username": "user1", "password": "password123"}
        response = self.client.post("/api/login/", data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)

    def test_login_invalid_user(self):
        data = {"username": "nosuchuser", "password": "password123"}
        response = self.client.post("/api/login/", data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_wrong_password(self):
        data = {"username": "user1", "password": "wrongpass"}
        response = self.client.post("/api/login/", data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    # ---------- Change password ----------
    def test_change_password(self):
        # Get JWT token for authentication
        token_response = self.client.post(
            "/api/login/", {"username": "user1", "password": "password123"}
        )
        token = token_response.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

        data = {"current_password": "password123", "new_password": "newstrongpass"}
        response = self.client.post("/api/change-password/", data)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_change_password_incorrect_current(self):
        # Get JWT token for authentication
        token_response = self.client.post(
            "/api/login/", {"username": "user1", "password": "password123"}
        )
        token = token_response.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

        data = {"current_password": "wrong", "new_password": "newstrongpass"}
        response = self.client.post("/api/change-password/", data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class XSSProtectionTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username="testuser", password="testpass123"
        )
        response = self.client.post(
            "/api/login/", {"username": "testuser", "password": "testpass123"}
        )
        token = response.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def test_post_content_sanitization(self):
        payload = {
            "title": "Test <script>alert(1)</script>",
            "content": "Test <img src=x onerror=alert(1)>",
            "status": "public",
        }
        response = self.client.post("/api/posts/", payload, format="json")
        self.assertEqual(response.status_code, 201)

        post_data = response.json()
        self.assertNotIn("<script>", post_data["title"])
        self.assertNotIn("onerror", post_data["content"])
