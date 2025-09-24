from django.db import models


# Create your models here.
class Post(models.Model):
    username = models.CharField(max_length=100, default="Anonymous")
    title = models.CharField(max_length=100)
    content = models.TextField(blank=True, null=True)
    likes = models.IntegerField(default=0)
    dislikes = models.IntegerField(default=0)
    image = models.ImageField(
        upload_to="post_images/", blank=True, null=True
    )  # allows text-only or image-only posts
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
