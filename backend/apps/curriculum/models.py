"""UTBK-SNBT 2027 subtests and global AppSettings models (SQLite & PostgreSQL ready)."""
from datetime import date

from django.db import models


class Subtest(models.Model):
    """Exact 7 UTBK-SNBT 2027 subtests — names must never be abbreviated."""

    class GroupName(models.TextChoices):
        TPS = "TPS", "TPS"
        LITERASI = "Literasi", "Literasi"

    id = models.CharField(max_length=16, primary_key=True)
    group_name = models.CharField(max_length=16, choices=GroupName.choices)
    name = models.CharField(max_length=120)
    question_count = models.PositiveIntegerField()
    duration_minutes = models.DecimalField(max_digits=5, decimal_places=1)
    description = models.TextField()
    example_skills = models.JSONField(default=list, blank=True)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["sort_order"]
        verbose_name = "Subtest"
        verbose_name_plural = "Subtests"

    def __str__(self) -> str:
        return f"[{self.group_name}] {self.name}"


class AppSettings(models.Model):
    """Singleton global application configuration (id = 1)."""

    id = models.PositiveSmallIntegerField(primary_key=True, default=1)
    chapter_practice_threshold = models.PositiveSmallIntegerField(default=60)
    utbk_exam_date = models.DateField(default=date(2027, 4, 20))
    key_dates = models.JSONField(default=list, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "App Settings"
        verbose_name_plural = "App Settings"
        constraints = [
            models.CheckConstraint(
                condition=models.Q(id=1),
                name="app_settings_singleton_id_1",
            )
        ]

    def __str__(self) -> str:
        return f"AppSettings (exam: {self.utbk_exam_date}, threshold: {self.chapter_practice_threshold}%)"
