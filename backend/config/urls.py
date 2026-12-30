"""Root URL configuration for Study Tracker API."""
from django.contrib import admin
from django.urls import include, path

from apps.core.views import HealthCheckView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/health/", HealthCheckView.as_view(), name="api-health"),
    path("api/v1/", include("apps.accounts.urls")),
    path("api/v1/", include("apps.curriculum.urls")),
    path("api/v1/", include("apps.plans.urls")),
]
