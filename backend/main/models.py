from django.db import models
from django.contrib.auth.models import User

class Post(models.Model):
    STATUS_CHOICES = [
        ('public', 'Public'),
        ('private', 'Private'),
    ]

    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name="posts", null=True, blank=True)
    title = models.CharField(max_length=100)
    content = models.TextField(blank=True, null=True)
    likes = models.IntegerField(default=0)
    dislikes = models.IntegerField(default=0)
    is_anonymous = models.BooleanField(default=False)
    image = models.ImageField(upload_to="post_images/", blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='public',
    )


    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        author_display = "Anonymous" if self.is_anonymous else self.author.username
        return f"{author_display}: {self.title}"
