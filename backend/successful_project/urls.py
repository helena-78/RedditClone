"""
URL configuration for successful_project project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.views.static import serve
from django.http import HttpResponse
from django.db import connection
from main.views import metrics_view

def healthz(request):
    return HttpResponse("ok", status=200)

def readyz(request):
    try:
        connection.cursor()
        return HttpResponse("ok", status=200)
    except Exception:
        return HttpResponse("db not ready", status=500)


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("main.urls")),  # Наш API
    path("healthz", healthz),   # <--- HERE
    path("readyz", readyz),
    path("metrics", metrics_view),
]
urlpatterns += [
    path('media/<path:path>', serve, {'document_root': settings.MEDIA_ROOT}),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

