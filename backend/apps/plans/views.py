"""API views for weekly plans, tasks, mentor builder operations, and Student Home."""
from datetime import date, timedelta

from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import User
from apps.core.permissions import (
    IsMentor,
    IsOwnerOrMentor,
    IsStudent,
    StudentScopedQuerysetMixin,
)
from apps.core.progress import calculate_weekly_progress
from apps.core.wib import days_until_date, get_week_start, get_wib_now
from apps.curriculum.models import AppSettings, Subtest

from .models import Task
from .serializers import (
    DuplicateWeekSerializer,
    MoveForwardSerializer,
    TaskCopySerializer,
    TaskSerializer,
    TaskWriteSerializer,
    compute_reminder_flags,
)


def _parse_week_start_param(raw: str | None) -> date:
    if not raw:
        return get_week_start()
    try:
        parsed = date.fromisoformat(raw.strip())
    except ValueError:
        return get_week_start()
    return get_week_start(parsed)


def _status_counts(tasks: list[Task]) -> dict[str, int]:
    counts = {
        "approved": 0,
        "submitted": 0,
        "revision_needed": 0,
        "todo": 0,
        "total": len(tasks),
    }
    for task in tasks:
        if task.status in counts:
            counts[task.status] += 1
    return counts


class TaskListCreateView(StudentScopedQuerysetMixin, APIView):
    """
    GET: list tasks for a student and WIB week with weighted progress summary.
         Students are strictly isolated to their own tasks (ignores student_id param).
    POST: mentor-only create task (optionally copying independent rows to other students).
    """

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAuthenticated(), IsMentor()]
        return [IsAuthenticated()]

    def get(self, request):
        week_start = _parse_week_start_param(request.query_params.get("week_start"))
        qs = Task.objects.select_related("student", "subtest").filter(
            week_start=week_start
        )
        qs = self.get_scoped_queryset(qs, request.user, student_field="student_id")

        if request.user.role == User.Role.MENTOR:
            student_id = request.query_params.get("student_id")
            if student_id:
                qs = qs.filter(student_id=student_id)

        tasks = list(qs.order_by("due_date", "created_at"))
        now_wib = get_wib_now()
        week_end = week_start + timedelta(days=6)
        return Response(
            {
                "week_start": week_start.isoformat(),
                "week_end": week_end.isoformat(),
                "progress": calculate_weekly_progress(tasks),
                "counts": _status_counts(tasks),
                "tasks": TaskSerializer(
                    tasks, many=True, context={"now_wib": now_wib}
                ).data,
            },
            status=status.HTTP_200_OK,
        )

    @transaction.atomic
    def post(self, request):
        serializer = TaskWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        student = User.objects.get(pk=data["student_id"], role=User.Role.STUDENT)
        subtest = Subtest.objects.get(pk=data["subtest_id"])
        copy_ids = [
            uid for uid in data.get("copy_to_student_ids", []) if uid != student.pk
        ]

        primary_task = Task.objects.create(
            student=student,
            subtest=subtest,
            week_start=data["week_start"],
            due_date=data["due_date"],
            title=data["title"],
            instructions=data.get("instructions", ""),
            weight=data["weight"],
            status=Task.Status.TODO,
            created_by=request.user,
        )

        copied_count = 0
        for other_id in copy_ids:
            other_student = User.objects.get(pk=other_id, role=User.Role.STUDENT)
            Task.objects.create(
                student=other_student,
                subtest=subtest,
                week_start=data["week_start"],
                due_date=data["due_date"],
                title=data["title"],
                instructions=data.get("instructions", ""),
                weight=data["weight"],
                status=Task.Status.TODO,
                created_by=request.user,
            )
            copied_count += 1

        return Response(
            {
                "task": TaskSerializer(
                    primary_task, context={"now_wib": get_wib_now()}
                ).data,
                "copied_count": copied_count,
            },
            status=status.HTTP_201_CREATED,
        )


class TaskDetailView(APIView):
    """
    GET: student (own only) or mentor.
    PATCH/DELETE: mentor only (students cannot edit/delete tasks).
    """

    def get_permissions(self):
        if self.request.method in ("PATCH", "DELETE"):
            return [IsAuthenticated(), IsMentor()]
        return [IsAuthenticated(), IsOwnerOrMentor()]

    def _get_object(self, pk):
        task = get_object_or_404(
            Task.objects.select_related("student", "subtest"), pk=pk
        )
        self.check_object_permissions(self.request, task)
        return task

    def get(self, request, pk):
        task = self._get_object(pk)
        return Response(
            TaskSerializer(task, context={"now_wib": get_wib_now()}).data,
            status=status.HTTP_200_OK,
        )

    @transaction.atomic
    def patch(self, request, pk):
        task = self._get_object(pk)
        serializer = TaskWriteSerializer(instance=task, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        if "student_id" in data:
            task.student = User.objects.get(pk=data["student_id"], role=User.Role.STUDENT)
        if "subtest_id" in data:
            task.subtest = Subtest.objects.get(pk=data["subtest_id"])
        if "week_start" in data:
            task.week_start = data["week_start"]
        if "due_date" in data:
            task.due_date = data["due_date"]
        if "title" in data:
            task.title = data["title"]
        if "instructions" in data:
            task.instructions = data["instructions"]
        if "weight" in data:
            task.weight = data["weight"]
        task.save()

        return Response(
            TaskSerializer(task, context={"now_wib": get_wib_now()}).data,
            status=status.HTTP_200_OK,
        )

    def delete(self, request, pk):
        task = self._get_object(pk)
        task.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TaskCopyView(APIView):
    """Mentor copies a task to selected students as independent editable TODO rows."""

    permission_classes = [IsAuthenticated, IsMentor]

    @transaction.atomic
    def post(self, request, pk):
        source = get_object_or_404(
            Task.objects.select_related("subtest"), pk=pk
        )
        serializer = TaskCopySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        student_ids = serializer.validated_data["student_ids"]

        created = []
        for sid in student_ids:
            student = User.objects.get(pk=sid, role=User.Role.STUDENT)
            created.append(
                Task.objects.create(
                    student=student,
                    subtest=source.subtest,
                    week_start=source.week_start,
                    due_date=source.due_date,
                    title=source.title,
                    instructions=source.instructions,
                    weight=source.weight,
                    status=Task.Status.TODO,
                    created_by=request.user,
                )
            )

        return Response(
            {
                "copied_count": len(created),
                "tasks": TaskSerializer(
                    created, many=True, context={"now_wib": get_wib_now()}
                ).data,
            },
            status=status.HTTP_201_CREATED,
        )


class TaskDuplicateWeekView(APIView):
    """Mentor duplicates all tasks from source_week -> target_week for a student."""

    permission_classes = [IsAuthenticated, IsMentor]

    @transaction.atomic
    def post(self, request):
        serializer = DuplicateWeekSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        student = User.objects.get(pk=data["student_id"], role=User.Role.STUDENT)
        source_week: date = data["source_week"]
        target_week: date = data["target_week"]
        shift_days = (target_week - source_week).days

        source_tasks = list(
            Task.objects.select_related("subtest")
            .filter(student=student, week_start=source_week)
            .order_by("due_date", "created_at")
        )
        if not source_tasks:
            return Response(
                {"detail": "Tidak ada tugas pada minggu sumber untuk diduplikasi."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        created = []
        for task in source_tasks:
            created.append(
                Task.objects.create(
                    student=student,
                    subtest=task.subtest,
                    week_start=target_week,
                    due_date=task.due_date + timedelta(days=shift_days),
                    title=task.title,
                    instructions=task.instructions,
                    weight=task.weight,
                    status=Task.Status.TODO,
                    created_by=request.user,
                )
            )

        return Response(
            {
                "duplicated_count": len(created),
                "source_week": source_week.isoformat(),
                "target_week": target_week.isoformat(),
                "tasks": TaskSerializer(
                    created, many=True, context={"now_wib": get_wib_now()}
                ).data,
            },
            status=status.HTTP_201_CREATED,
        )


class TaskMoveForwardView(APIView):
    """Mentor explicitly moves an unfinished task forward to another week."""

    permission_classes = [IsAuthenticated, IsMentor]

    @transaction.atomic
    def post(self, request, pk):
        task = get_object_or_404(
            Task.objects.select_related("student", "subtest"), pk=pk
        )
        if task.status == Task.Status.APPROVED:
            return Response(
                {"detail": "Tugas yang sudah disetujui tidak dapat dipindahkan."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = MoveForwardSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        target_week = serializer.validated_data.get("target_week") or (
            task.week_start + timedelta(days=7)
        )
        if target_week == task.week_start:
            return Response(
                {"target_week": "Minggu tujuan harus berbeda dari minggu saat ini."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        shift_days = (target_week - task.week_start).days
        task.week_start = target_week
        task.due_date = task.due_date + timedelta(days=shift_days)
        task.save(update_fields=["week_start", "due_date", "updated_at"])

        return Response(
            TaskSerializer(task, context={"now_wib": get_wib_now()}).data,
            status=status.HTTP_200_OK,
        )


def _reminder_sort_key(item: tuple[Task, dict[str, bool]]):
    task, flags = item
    if task.status == Task.Status.REVISION_NEEDED:
        priority = 0
    elif flags["is_overdue"]:
        priority = 1
    elif flags["is_due_soon"]:
        priority = 2
    elif flags["is_due_today"]:
        priority = 3
    else:
        priority = 4
    return (priority, task.due_date)


class StudentHomeView(APIView):
    """
    Aggregated payload for Student Home (Beranda) in mandatory PRD §3.1 order:
    Goals -> UTBK Countdown -> Weekly Progress -> Today & Reminders.
    """

    permission_classes = [IsAuthenticated, IsStudent]

    def get(self, request):
        now_wib = get_wib_now()
        today_wib = now_wib.date()
        week_start = _parse_week_start_param(request.query_params.get("week_start"))
        week_end = week_start + timedelta(days=6)

        app_settings = AppSettings.objects.filter(id=1).first()
        exam_date = app_settings.utbk_exam_date if app_settings else date(2027, 4, 20)
        key_dates = app_settings.key_dates if app_settings else []

        week_tasks = list(
            Task.objects.select_related("student", "subtest")
            .filter(student=request.user, week_start=week_start)
            .order_by("due_date", "created_at")
        )
        progress = calculate_weekly_progress(week_tasks)
        progress["counts"] = _status_counts(week_tasks)

        all_tasks = list(
            Task.objects.select_related("student", "subtest")
            .filter(student=request.user)
            .order_by("due_date", "created_at")
        )
        reminder_pairs: list[tuple[Task, dict[str, bool]]] = []
        overdue_count = 0
        revision_count = 0
        due_soon_count = 0
        due_today_count = 0

        for task in all_tasks:
            flags = compute_reminder_flags(task, now_wib=now_wib)
            if flags["is_overdue"]:
                overdue_count += 1
            if task.status == Task.Status.REVISION_NEEDED:
                revision_count += 1
            if flags["is_due_soon"]:
                due_soon_count += 1
            if flags["is_due_today"]:
                due_today_count += 1

            include = flags["is_due_today"] or (
                task.status != Task.Status.APPROVED
                and (
                    flags["is_overdue"]
                    or task.status == Task.Status.REVISION_NEEDED
                    or flags["is_due_soon"]
                )
            )
            if include:
                reminder_pairs.append((task, flags))

        reminder_pairs.sort(key=_reminder_sort_key)
        reminder_tasks = [pair[0] for pair in reminder_pairs]

        return Response(
            {
                "goals": [],  # Populated in Milestone 5
                "countdown": {
                    "days_remaining": days_until_date(exam_date, today_wib),
                    "exam_date": exam_date.isoformat(),
                    "exam_window": "20–29 Apr 2027",
                    "key_dates": key_dates,
                },
                "week_start": week_start.isoformat(),
                "week_end": week_end.isoformat(),
                "weekly_progress": progress,
                "reminder_counts": {
                    "overdue": overdue_count,
                    "revision_needed": revision_count,
                    "due_soon": due_soon_count,
                    "due_today": due_today_count,
                },
                "reminders": TaskSerializer(
                    reminder_tasks, many=True, context={"now_wib": now_wib}
                ).data,
            },
            status=status.HTTP_200_OK,
        )
