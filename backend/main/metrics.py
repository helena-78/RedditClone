from prometheus_client import Counter, Histogram, Gauge, CollectorRegistry, generate_latest
from django.db import connection
import time

# Create a custom registry for our metrics
registry = CollectorRegistry()


# Golden Signal Metrics

# 1. LATENCY - Request duration histogram
request_latency = Histogram(
    'http_request_duration_seconds',
    'HTTP request latency in seconds',
    ['method', 'endpoint', 'status'],
    registry=registry,
    buckets=(0.01, 0.05, 0.1, 0.5, 1.0, 2.5, 5.0, 10.0)
)

# 2. TRAFFIC - Request counter
request_count = Counter(
    'http_requests_total',
    'Total number of HTTP requests',
    ['method', 'endpoint', 'status'],
    registry=registry
)

# 3. ERRORS - Error counter
error_count = Counter(
    'http_errors_total',
    'Total number of HTTP errors',
    ['method', 'endpoint', 'error_type'],
    registry=registry
)


# Application-specific Metrics

# 4. BUSINESS METRIC - Total posts gauge
total_posts = Gauge(
    'app_posts_total',
    'Total number of posts in the system',
    registry=registry
)

# Additional business metrics (optional but useful)
total_users = Gauge(
    'app_users_total',
    'Total number of registered users',
    registry=registry
)

posts_created_total = Counter(
    'app_posts_created_total',
    'Total number of posts created',
    registry=registry
)

users_registered_total = Counter(
    'app_users_registered_total',
    'Total number of users registered',
    registry=registry
)


def update_business_metrics():
    """Update gauge metrics with current database values"""
    try:
        from django.contrib.auth import get_user_model
        from main.models import Post

        User = get_user_model()

        # Update post count
        post_count = Post.objects.count()
        total_posts.set(post_count)

        # Update user count
        user_count = User.objects.count()
        total_users.set(user_count)
    except Exception as e:
        print(f"Error updating business metrics: {e}")


def get_metrics():
    """Generate metrics in Prometheus format"""
    # Update business metrics before serving
    update_business_metrics()
    return generate_latest(registry)