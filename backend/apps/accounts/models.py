"""Custom User and InviteToken models (SQLite & PostgreSQL compatible)."""
import uuid

from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.db import models

from .managers import UserManager


def derive_initials(full_name: str) -> str:
    """Derive 2 uppercase initials from a full name."""
    parts = [p for p in full_name.strip().split() if p]
    if not parts:
        return "ST"
    if len(parts) == 1:
        return parts[0][:2].upper()
    return (parts[0][0] + parts[1][0]).upper()


class User(AbstractBaseUser, PermissionsMixin):
    class Role(models.TextChoices):
        MENTOR = "mentor", "Mentor"
        STUDENT = "student", "Student"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True)
    role = models.CharField(
        max_length=16,
        choices=Role.choices,
        default=Role.STUDENT,
    )
    full_name = models.CharField(max_length=150)
    initials = models.CharField(max_length=4, blank=True)
    avatar_color = models.CharField(max_length=16, default="#4B50B8")
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["full_name"]

    class Meta:
        ordering = ["full_name"]
        verbose_name = "User"
        verbose_name_plural = "Users"

    def save(self, *args, **kwargs):
        self.email = self.email.lower()
        if not self.initials:
            self.initials = derive_initials(self.full_name)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.full_name} ({self.role})"


class InviteToken(models.Model):
    """One-time hashed token for invite-only account activation / password setup."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="invite_tokens",
    )
    token_hash = models.CharField(max_length=128, unique=True)
    expires_at = models.DateTimeField()
    used_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Invite Token"
        verbose_name_plural = "Invite Tokens"

    def __str__(self) -> str:
        status = "used" if self.used_at else "active"
        return f"Invite for {self.user.email} ({status})"
