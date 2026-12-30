"""Weekly Task model (SQLite & PostgreSQL compatible)."""
import uuid

from django.conf import settings
from django.db import models


class Task(models.Model):
    """Individualized weekly study task assigned by the mentor to a student."""

    class Status(models.TextChoices):
        TODO = "todo", "Belum dikerjakan"
        SUBMITTED = "submitted", "Menunggu review"
        REVISION_NEEDED = "revision_needed", "Perlu revisi"
        APPROVED = "approved", "Disetujui"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="tasks",
    )
    subtest = models.ForeignKey(
        "curriculum.Subtest",
        on_delete=models.PROTECT,
        related_name="tasks",
    )
    week_start = models.DateField()
    due_date = models.DateTimeField()
    title = models.CharField(max_length=200)
    instructions = models.TextField(blank=True, default="")
    weight = models.PositiveIntegerField(default=1)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.TODO,
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_tasks",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["due_date", "created_at"]
        verbose_name = "Task"
        verbose_name_plural = "Tasks"
        indexes = [
            models.Index(fields=["student", "week_start"], name="idx_tasks_student_week"),
        ]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(weight__gte=1),
                name="task_weight_gte_1",
            )
        ]

    def __str__(self) -> str:
        return f"[{self.week_start}] {self.student.full_name} — {self.title} ({self.status})"
