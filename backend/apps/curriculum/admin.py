from django.contrib import admin

from .models import AppSettings, Subtest


@admin.register(Subtest)
class SubtestAdmin(admin.ModelAdmin):
    list_display = ("id", "group_name", "name", "question_count", "duration_minutes", "sort_order")
    list_filter = ("group_name",)
    ordering = ("sort_order",)


@admin.register(AppSettings)
class AppSettingsAdmin(admin.ModelAdmin):
    list_display = ("id", "utbk_exam_date", "chapter_practice_threshold", "updated_at")
