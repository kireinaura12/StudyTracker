"""Serializers for weekly study plans, tasks, copying, week duplication, and reminders."""
from datetime import timedelta

from rest_framework import serializers

from apps.accounts.models import User
from apps.core.wib import WIB, get_week_start, get_wib_now
from apps.curriculum.models import Subtest

from .models import Task


def compute_reminder_flags(task: Task, now_wib=None) -> dict[str, bool]:
    """Compute WIB reminder flags for a task."""
    now = now_wib or get_wib_now()
    due_wib = task.due_date.astimezone(WIB)
    today_wib = now.date()
    is_due_today = due_wib.date() == today_wib
    is_unresolved = task.status in (Task.Status.TODO, Task.Status.REVISION_NEEDED)
    is_overdue = is_unresolved and due_wib < now
    is_due_soon = (
        is_unresolved
        and not is_overdue
        and now <= due_wib <= (now + timedelta(hours=48))
    )
    return {
        "is_overdue": is_overdue,
        "is_due_soon": is_due_soon,
        "is_due_today": is_due_today,
    }


class TaskSerializer(serializers.ModelSerializer):
    student_id = serializers.UUIDField(read_only=True)
    student_name = serializers.CharField(source="student.full_name", read_only=True)
    subtest_id = serializers.CharField(read_only=True)
    subtest_name = serializers.CharField(source="subtest.name", read_only=True)
    subtest_group = serializers.CharField(source="subtest.group_name", read_only=True)
    created_by_id = serializers.UUIDField(read_only=True)
    due_date_wib = serializers.SerializerMethodField()
    due_day_wib = serializers.SerializerMethodField()
    is_overdue = serializers.SerializerMethodField()
    is_due_soon = serializers.SerializerMethodField()
    is_due_today = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = (
            "id",
            "student_id",
            "student_name",
            "subtest_id",
            "subtest_name",
            "subtest_group",
            "week_start",
            "due_date",
            "due_date_wib",
            "due_day_wib",
            "title",
            "instructions",
            "weight",
            "status",
            "created_by_id",
            "created_at",
            "updated_at",
            "is_overdue",
            "is_due_soon",
            "is_due_today",
        )
        read_only_fields = fields

    def _flags(self, obj: Task) -> dict[str, bool]:
        cache = self.context.setdefault("_reminder_flags_cache", {})
        if obj.id not in cache:
            now_wib = self.context.get("now_wib") or get_wib_now()
            cache[obj.id] = compute_reminder_flags(obj, now_wib=now_wib)
        return cache[obj.id]

    def get_due_date_wib(self, obj: Task) -> str:
        return obj.due_date.astimezone(WIB).isoformat()

    def get_due_day_wib(self, obj: Task) -> str:
        return obj.due_date.astimezone(WIB).date().isoformat()

    def get_is_overdue(self, obj: Task) -> bool:
        return self._flags(obj)["is_overdue"]

    def get_is_due_soon(self, obj: Task) -> bool:
        return self._flags(obj)["is_due_soon"]

    def get_is_due_today(self, obj: Task) -> bool:
        return self._flags(obj)["is_due_today"]


class TaskWriteSerializer(serializers.Serializer):
    student_id = serializers.UUIDField(required=False)
    subtest_id = serializers.CharField(max_length=16, required=False)
    week_start = serializers.DateField(required=False)
    due_date = serializers.DateTimeField(required=False)
    title = serializers.CharField(max_length=200, required=False)
    instructions = serializers.CharField(required=False, allow_blank=True, default="")
    weight = serializers.IntegerField(min_value=1, required=False, default=1)
    copy_to_student_ids = serializers.ListField(
        child=serializers.UUIDField(),
        required=False,
        default=list,
        write_only=True,
    )

    def validate_title(self, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError("Judul tugas wajib diisi.")
        return cleaned

    def validate_subtest_id(self, value: str) -> str:
        if not Subtest.objects.filter(id=value).exists():
            raise serializers.ValidationError("Subtes UTBK tidak ditemukan.")
        return value

    def validate_student_id(self, value):
        if not User.objects.filter(pk=value, role=User.Role.STUDENT).exists():
            raise serializers.ValidationError("Siswa tidak ditemukan.")
        return value

    def validate_copy_to_student_ids(self, values):
        if not values:
            return []
        unique_ids = list(dict.fromkeys(values))
        existing_count = User.objects.filter(
            pk__in=unique_ids, role=User.Role.STUDENT
        ).count()
        if existing_count != len(unique_ids):
            raise serializers.ValidationError(
                "Satu atau lebih siswa tujuan salinan tidak ditemukan."
            )
        return unique_ids

    def validate(self, attrs):
        is_create = self.instance is None
        if is_create:
            for req in ("student_id", "subtest_id", "due_date", "title"):
                if req not in attrs:
                    raise serializers.ValidationError({req: "Bagian ini wajib diisi."})
            due_date = attrs["due_date"]
            raw_week = attrs.get("week_start") or get_week_start(due_date)
            attrs["week_start"] = get_week_start(raw_week)
        else:
            if "week_start" in attrs:
                attrs["week_start"] = get_week_start(attrs["week_start"])
            elif "due_date" in attrs and "week_start" not in attrs:
                # Keep existing week_start unless explicitly moved; mentor uses move-forward for week shifts
                pass
        return attrs


class TaskCopySerializer(serializers.Serializer):
    student_ids = serializers.ListField(
        child=serializers.UUIDField(),
        allow_empty=False,
    )

    def validate_student_ids(self, values):
        unique_ids = list(dict.fromkeys(values))
        existing_count = User.objects.filter(
            pk__in=unique_ids, role=User.Role.STUDENT
        ).count()
        if existing_count != len(unique_ids):
            raise serializers.ValidationError("Satu atau lebih siswa tidak ditemukan.")
        return unique_ids


class DuplicateWeekSerializer(serializers.Serializer):
    student_id = serializers.UUIDField()
    source_week = serializers.DateField()
    target_week = serializers.DateField()

    def validate_student_id(self, value):
        if not User.objects.filter(pk=value, role=User.Role.STUDENT).exists():
            raise serializers.ValidationError("Siswa tidak ditemukan.")
        return value

    def validate(self, attrs):
        src = get_week_start(attrs["source_week"])
        tgt = get_week_start(attrs["target_week"])
        if src == tgt:
            raise serializers.ValidationError(
                {"target_week": "Minggu tujuan harus berbeda dari minggu sumber."}
            )
        attrs["source_week"] = src
        attrs["target_week"] = tgt
        return attrs


class MoveForwardSerializer(serializers.Serializer):
    target_week = serializers.DateField(required=False)

    def validate_target_week(self, value):
        return get_week_start(value)
