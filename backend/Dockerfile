# Backend Dockerfile for Django REST API
# FROM python:3.12-slim
FROM public.ecr.aws/docker/library/python:3.12-slim

ARG SECRET_KEY
ENV DJANGO_SECRET_KEY=${SECRET_KEY}

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

# Set work directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    postgresql-client \
    libpq-dev \
    gcc \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --upgrade pip && \
    pip install -r requirements.txt && \
    pip install gunicorn daphne channels channels-redis prometheus_client

# Copy project files
COPY . .

# Create media directory for image uploads
RUN mkdir -p /app/media/post_images && \
    chmod -R 755 /app/media

# Collect static files (if you add static file serving later)
RUN python manage.py collectstatic --noinput || true

# Create non-root user
RUN useradd -m -u 1000 appuser && \
    chown -R appuser:appuser /app

USER appuser

# Expose port
EXPOSE 8000

# Health check - using curl instead of Python requests
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:8000/api/posts/ || exit 1

# Run migrations and start gunicorn
# Note: Adjust 'main.wsgi:application' if your wsgi module is named differently
CMD python manage.py migrate && \
    daphne -b 0.0.0.0 -p 8000 successful_project.asgi:application
#CMD python manage.py migrate && \
#    gunicorn --workers 3 --bind 0.0.0.0:8000 --timeout 120 \
#    --access-logfile - --error-logfile - successful_project.wsgi:application