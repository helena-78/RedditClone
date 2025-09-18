from django.db import models


# Create your models here.
class Post(models.Model):
    username = models.CharField(max_length=100, default="Anonymous")
    title = models.CharField(max_length=100)
    content = models.TextField()
    likes = models.IntegerField(default=0)
    dislikes = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
