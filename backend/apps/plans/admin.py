from django.contrib import admin

from .models import Task


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = (
        "title",
        "student",
        "subtest",
        "week_start",
        "due_date",
        "weight",
        "status",
    )
    list_filter = ("status", "week_start", "subtest")
    search_fields = ("title", "student__full_name", "student__email")
    ordering = ("-week_start", "due_date")
