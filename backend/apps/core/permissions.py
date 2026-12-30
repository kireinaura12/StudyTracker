"""Shared DRF role-based permission classes and queryset isolation helpers."""
from rest_framework.permissions import SAFE_METHODS, BasePermission


class IsMentor(BasePermission):
    """Allow access only to authenticated mentor/admin users."""

    def has_permission(self, request, view) -> bool:
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == "mentor"
        )


class IsStudent(BasePermission):
    """Allow access only to authenticated student users."""

    def has_permission(self, request, view) -> bool:
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.role == "student"
        )


class IsMentorOrReadOnly(BasePermission):
    """Authenticated users can read; only mentors can write."""

    def has_permission(self, request, view) -> bool:
        if not (request.user and request.user.is_authenticated):
            return False
        if request.method in SAFE_METHODS:
            return True
        return request.user.role == "mentor"


class IsOwnerOrMentor(BasePermission):
    """Mentors have full access; students only access their own records."""

    def has_permission(self, request, view) -> bool:
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj) -> bool:
        if not (request.user and request.user.is_authenticated):
            return False
        if request.user.role == "mentor":
            return True
        if obj == request.user:
            return True
        return getattr(obj, "student_id", None) == request.user.id


class StudentScopedQuerysetMixin:
    """
    Reusable DRF mixin that enforces strict student data isolation.
    When user.role == 'student', unconditionally filters queryset by
    student_field=user and ignores any client-supplied student_id.
    """

    student_field: str = "student"

    def get_scoped_queryset(self, queryset, user, student_field: str | None = None):
        field = student_field or self.student_field
        if user.role == "mentor":
            return queryset
        return queryset.filter(**{field: user.pk})

