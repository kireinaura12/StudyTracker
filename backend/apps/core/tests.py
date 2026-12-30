"""M0 unit tests: seed data, WIB helpers, weighted progress math, and health endpoint."""
from datetime import date, datetime, timezone
from decimal import Decimal
from types import SimpleNamespace

from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.core.progress import calculate_weekly_progress
from apps.core.wib import WIB, days_until_date, get_week_end, get_week_start
from apps.curriculum.models import AppSettings, Subtest
from apps.goals.models import Program, University


class SeedInitialDataTests(TestCase):
    def test_seed_is_idempotent_and_matches_prd_spec(self):
        call_command("seed_initial_data")
        call_command("seed_initial_data")

        subtests = list(Subtest.objects.all())
        self.assertEqual(len(subtests), 7)
        self.assertEqual(sum(s.question_count for s in subtests), 160)
        self.assertEqual(sum(s.duration_minutes for s in subtests), Decimal("195.0"))

        expected_names = [
            "Penalaran Umum",
            "Pengetahuan dan Pemahaman Umum",
            "Pemahaman Bacaan dan Menulis",
            "Pengetahuan Kuantitatif",
            "Literasi Ilmu Pengetahuan",
            "Literasi Bahasa Inggris",
            "Penalaran Matematika",
        ]
        self.assertEqual([s.name for s in subtests], expected_names)
        self.assertEqual(
            [s.group_name for s in subtests],
            ["TPS", "TPS", "TPS", "TPS", "Literasi", "Literasi", "Literasi"],
        )

        settings_obj = AppSettings.objects.get(id=1)
        self.assertEqual(settings_obj.chapter_practice_threshold, 60)
        self.assertEqual(settings_obj.utbk_exam_date, date(2027, 4, 20))
        self.assertEqual(len(settings_obj.key_dates), 4)

        self.assertGreaterEqual(University.objects.count(), 10)
        self.assertGreaterEqual(Program.objects.count(), 50)

    def test_seed_with_demo_users(self):
        call_command("seed_initial_data", with_demo_users=True)
        call_command("seed_initial_data", with_demo_users=True)

        self.assertEqual(User.objects.filter(role=User.Role.MENTOR).count(), 1)
        self.assertEqual(User.objects.filter(role=User.Role.STUDENT).count(), 4)
        mentor = User.objects.get(email="mentor@studytracker.local")
        self.assertEqual(mentor.initials, "KN")
        self.assertTrue(mentor.check_password("Mentor123!"))


class WibHelperTests(TestCase):
    def test_utc_sunday_evening_is_monday_in_wib(self):
        # 2026-12-27 18:00 UTC == 2026-12-28 01:00 WIB (Monday)
        dt_utc = datetime(2026, 12, 27, 18, 0, tzinfo=timezone.utc)
        week_start = get_week_start(dt_utc)
        self.assertEqual(week_start, date(2026, 12, 28))
        week_end = get_week_end(week_start)
        self.assertEqual(week_end.tzinfo, WIB)
        self.assertEqual(week_end.date(), date(2027, 1, 3))
        self.assertEqual(week_end.hour, 23)
        self.assertEqual(week_end.minute, 59)

    def test_days_until_utbk(self):
        self.assertEqual(days_until_date(date(2027, 4, 20), date(2026, 12, 28)), 113)
        self.assertEqual(days_until_date(date(2027, 4, 20), date(2027, 5, 1)), 0)


class WeightedProgressTests(TestCase):
    def test_empty_week_returns_none_percentage_not_zero(self):
        result = calculate_weekly_progress([])
        self.assertTrue(result["empty_week"])
        self.assertIsNone(result["approved_pct"])
        self.assertIsNone(result["waiting_pct"])
        self.assertEqual(result["approved_blocks"], 0)
        self.assertEqual(result["waiting_blocks"], 0)
        self.assertFalse(result["is_complete"])

    def test_submitted_task_lights_gold_blocks_without_increasing_approved_pct(self):
        tasks = [
            SimpleNamespace(weight=3, status="approved"),
            SimpleNamespace(weight=1, status="submitted"),
            SimpleNamespace(weight=1, status="todo"),
        ]
        result = calculate_weekly_progress(tasks)
        self.assertFalse(result["empty_week"])
        self.assertEqual(result["approved_pct"], 60)
        self.assertEqual(result["waiting_pct"], 20)
        self.assertEqual(result["approved_blocks"], 6)
        self.assertEqual(result["waiting_blocks"], 2)
        self.assertFalse(result["is_complete"])

    def test_all_approved_sets_complete_flag(self):
        tasks = [
            SimpleNamespace(weight=2, status="approved"),
            SimpleNamespace(weight=3, status="approved"),
        ]
        result = calculate_weekly_progress(tasks)
        self.assertEqual(result["approved_pct"], 100)
        self.assertEqual(result["approved_blocks"], 10)
        self.assertEqual(result["waiting_blocks"], 0)
        self.assertTrue(result["is_complete"])


class HealthEndpointTests(TestCase):
    def test_health_endpoint_returns_seed_counts(self):
        call_command("seed_initial_data")
        client = APIClient()
        response = client.get("/api/v1/health/")
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["status"], "ok")
        self.assertEqual(data["timezone"], "Asia/Jakarta")
        self.assertEqual(data["subtests_count"], 7)
        self.assertGreaterEqual(data["universities_count"], 10)
        self.assertGreaterEqual(data["programs_count"], 50)
