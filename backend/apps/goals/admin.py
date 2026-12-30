from django.contrib import admin

from .models import Program, University


@admin.register(University)
class UniversityAdmin(admin.ModelAdmin):
    list_display = ("short_name", "name")
    search_fields = ("short_name", "name")


@admin.register(Program)
class ProgramAdmin(admin.ModelAdmin):
    list_display = ("name", "degree", "university")
    list_filter = ("degree", "university")
    search_fields = ("name", "university__name", "university__short_name")
