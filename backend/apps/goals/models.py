"""Seeded PTN universities and study programs (Goal model added in M5)."""
import uuid

from django.db import models


class University(models.Model):
    """Seeded Indonesian PTN universities (no live PDDikti dependency)."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200, unique=True)
    short_name = models.CharField(max_length=32, blank=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "University"
        verbose_name_plural = "Universities"

    def __str__(self) -> str:
        return f"{self.short_name} — {self.name}" if self.short_name else self.name


class Program(models.Model):
    """Study program belonging to a seeded University."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    university = models.ForeignKey(
        University,
        on_delete=models.CASCADE,
        related_name="programs",
    )
    name = models.CharField(max_length=200)
    degree = models.CharField(max_length=16, default="S1")

    class Meta:
        ordering = ["university__name", "name"]
        verbose_name = "Program"
        verbose_name_plural = "Programs"
        constraints = [
            models.UniqueConstraint(
                fields=["university", "name", "degree"],
                name="uniq_program_per_university",
            )
        ]

    def __str__(self) -> str:
        label = self.university.short_name or self.university.name
        return f"{self.degree} {self.name} — {label}"
