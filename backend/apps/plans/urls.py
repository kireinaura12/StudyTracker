"""URL routes for weekly plans, tasks, and student home."""
from django.urls import path

from .views import (
    StudentHomeView,
    TaskCopyView,
    TaskDetailView,
    TaskDuplicateWeekView,
    TaskListCreateView,
    TaskMoveForwardView,
)

urlpatterns = [
    path("student/home/", StudentHomeView.as_view(), name="student-home"),
    path("tasks/", TaskListCreateView.as_view(), name="task-list-create"),
    path(
        "tasks/duplicate-week/",
        TaskDuplicateWeekView.as_view(),
        name="task-duplicate-week",
    ),
    path("tasks/<uuid:pk>/", TaskDetailView.as_view(), name="task-detail"),
    path("tasks/<uuid:pk>/copy/", TaskCopyView.as_view(), name="task-copy"),
    path(
        "tasks/<uuid:pk>/move-forward/",
        TaskMoveForwardView.as_view(),
        name="task-move-forward",
    ),
]
