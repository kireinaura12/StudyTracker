"""URL routes for authentication and mentor student administration."""
from django.urls import path

from .views import (
    ActivateInviteView,
    AdminStudentDetailView,
    AdminStudentListCreateView,
    LoginView,
    LogoutView,
    MeView,
    RefreshView,
)

urlpatterns = [
    path("auth/login/", LoginView.as_view(), name="auth-login"),
    path("auth/refresh/", RefreshView.as_view(), name="auth-refresh"),
    path("auth/logout/", LogoutView.as_view(), name="auth-logout"),
    path("auth/me/", MeView.as_view(), name="auth-me"),
    path("auth/activate/", ActivateInviteView.as_view(), name="auth-activate"),
    path("admin/students/", AdminStudentListCreateView.as_view(), name="admin-students"),
    path(
        "admin/students/<uuid:pk>/",
        AdminStudentDetailView.as_view(),
        name="admin-student-detail",
    ),
]
