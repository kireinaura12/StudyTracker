"""M2 automated tests: Task RBAC isolation, weighted progress, reminders, Plan Builder, and subtests."""
from datetime import date, datetime, time, timedelta

from django.core.management import call_command
from rest_framework.test import APITestCase

from apps.accounts.models import User
from apps.core.wib import WIB, get_week_start, get_wib_now
from apps.plans.models import Task


class PlansApiTests(APITestCase):
    def setUp(self):
        call_command("seed_initial_data")
        self.mentor = User.objects.create_superuser(
            email="mentor@m2.local",
            password="MentorPassword123!",
            full_name="Kak Naura",
        )
        self.student_a = User.objects.create_user(
            email="raka@m2.local",
            password="StudentPassword123!",
            full_name="Raka Pratama",
            role=User.Role.STUDENT,
        )
        self.student_b = User.objects.create_user(
            email="nadia@m2.local",
            password="StudentPassword123!",
            full_name="Nadia Putri",
            role=User.Role.STUDENT,
        )
        self.week_start = get_week_start()
        self.due_midweek = datetime.combine(
            self.week_start + timedelta(days=2), time(21, 0), tzinfo=WIB
        )

    def _login(self, email: str, password: str):
        self.client.cookies.clear()
        res = self.client.post(
            "/api/v1/auth/login/",
            {"email": email, "password": password},
            format="json",
        )
        self.assertEqual(res.status_code, 200)

    def test_subtests_endpoint_requires_auth_and_returns_7_exact_subtests(self):
        self.assertEqual(self.client.get("/api/v1/subtests/").status_code, 401)
        self._login("raka@m2.local", "StudentPassword123!")
        res = self.client.get("/api/v1/subtests/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(len(res.data), 7)
        self.assertEqual(sum(s["question_count"] for s in res.data), 160)
        self.assertEqual(res.data[0]["name"], "Penalaran Umum")
        self.assertEqual(res.data[4]["group_name"], "Literasi")

    def test_student_data_isolation_and_write_forbidden(self):
        task_b = Task.objects.create(
            student=self.student_b,
            subtest_id="pu",
            week_start=self.week_start,
            due_date=self.due_midweek,
            title="Tugas Rahasia Nadia",
            weight=2,
            status=Task.Status.TODO,
            created_by=self.mentor,
        )
        Task.objects.create(
            student=self.student_a,
            subtest_id="pk",
            week_start=self.week_start,
            due_date=self.due_midweek,
            title="Tugas Raka",
            weight=1,
            status=Task.Status.TODO,
            created_by=self.mentor,
        )

        self._login("raka@m2.local", "StudentPassword123!")

        # Ignoring client-supplied student_id
        list_res = self.client.get(
            f"/api/v1/tasks/?student_id={self.student_b.id}&week_start={self.week_start.isoformat()}"
        )
        self.assertEqual(list_res.status_code, 200)
        titles = [t["title"] for t in list_res.data["tasks"]]
        self.assertEqual(titles, ["Tugas Raka"])

        # Cannot inspect another student's task detail
        self.assertEqual(
            self.client.get(f"/api/v1/tasks/{task_b.id}/").status_code, 403
        )

        # Cannot mutate tasks via any mentor endpoint
        self.assertEqual(
            self.client.post(
                "/api/v1/tasks/",
                {
                    "student_id": str(self.student_a.id),
                    "subtest_id": "pu",
                    "due_date": self.due_midweek.isoformat(),
                    "title": "Illegal",
                    "weight": 1,
                },
                format="json",
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.patch(
                f"/api/v1/tasks/{task_b.id}/",
                {"title": "Nope"},
                format="json",
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.delete(f"/api/v1/tasks/{task_b.id}/").status_code, 403
        )
        self.assertEqual(
            self.client.post(
                f"/api/v1/tasks/{task_b.id}/copy/",
                {"student_ids": [str(self.student_a.id)]},
                format="json",
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.post(
                "/api/v1/tasks/duplicate-week/",
                {
                    "student_id": str(self.student_a.id),
                    "source_week": self.week_start.isoformat(),
                    "target_week": (self.week_start + timedelta(days=7)).isoformat(),
                },
                format="json",
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.post(
                f"/api/v1/tasks/{task_b.id}/move-forward/",
                {},
                format="json",
            ).status_code,
            403,
        )

    def test_empty_week_returns_none_percentage_and_waiting_does_not_raise_approved(self):
        self._login("raka@m2.local", "StudentPassword123!")

        empty_home = self.client.get(
            f"/api/v1/student/home/?week_start={(self.week_start + timedelta(days=14)).isoformat()}"
        )
        self.assertEqual(empty_home.status_code, 200)
        prog = empty_home.data["weekly_progress"]
        self.assertTrue(prog["empty_week"])
        self.assertIsNone(prog["approved_pct"])
        self.assertIsNone(prog["waiting_pct"])
        self.assertEqual(empty_home.data["countdown"]["exam_date"], "2027-04-20")

        # Add 3 approved + 1 submitted + 1 todo (weights: 3, 1, 1)
        Task.objects.create(
            student=self.student_a,
            subtest_id="pu",
            week_start=self.week_start,
            due_date=self.due_midweek,
            title="Approved 3",
            weight=3,
            status=Task.Status.APPROVED,
            created_by=self.mentor,
        )
        Task.objects.create(
            student=self.student_a,
            subtest_id="pk",
            week_start=self.week_start,
            due_date=self.due_midweek,
            title="Submitted 1",
            weight=1,
            status=Task.Status.SUBMITTED,
            created_by=self.mentor,
        )
        Task.objects.create(
            student=self.student_a,
            subtest_id="pm",
            week_start=self.week_start,
            due_date=self.due_midweek,
            title="Todo 1",
            weight=1,
            status=Task.Status.TODO,
            created_by=self.mentor,
        )

        res = self.client.get(
            f"/api/v1/student/home/?week_start={self.week_start.isoformat()}"
        )
        self.assertEqual(res.status_code, 200)
        wp = res.data["weekly_progress"]
        self.assertFalse(wp["empty_week"])
        self.assertEqual(wp["approved_pct"], 60)
        self.assertEqual(wp["waiting_pct"], 20)
        self.assertEqual(wp["approved_blocks"], 6)
        self.assertEqual(wp["waiting_blocks"], 2)

    def test_student_home_reminders_wib_priority(self):
        now_wib = get_wib_now()
        # Overdue todo
        Task.objects.create(
            student=self.student_a,
            subtest_id="pu",
            week_start=self.week_start,
            due_date=now_wib - timedelta(hours=5),
            title="Overdue Task",
            weight=1,
            status=Task.Status.TODO,
            created_by=self.mentor,
        )
        # Revision needed
        Task.objects.create(
            student=self.student_a,
            subtest_id="pm",
            week_start=self.week_start,
            due_date=now_wib + timedelta(days=3),
            title="Revision Task",
            weight=1,
            status=Task.Status.REVISION_NEEDED,
            created_by=self.mentor,
        )
        # Due soon (<48h)
        Task.objects.create(
            student=self.student_a,
            subtest_id="pk",
            week_start=self.week_start,
            due_date=now_wib + timedelta(hours=20),
            title="Due Soon Task",
            weight=1,
            status=Task.Status.TODO,
            created_by=self.mentor,
        )

        self._login("raka@m2.local", "StudentPassword123!")
        res = self.client.get("/api/v1/student/home/")
        self.assertEqual(res.status_code, 200)
        counts = res.data["reminder_counts"]
        self.assertEqual(counts["overdue"], 1)
        self.assertEqual(counts["revision_needed"], 1)
        self.assertEqual(counts["due_soon"], 1)
        reminder_titles = [t["title"] for t in res.data["reminders"]]
        self.assertEqual(
            reminder_titles,
            ["Revision Task", "Overdue Task", "Due Soon Task"],
        )

    def test_mentor_create_copy_duplicate_week_and_move_forward(self):
        self._login("mentor@m2.local", "MentorPassword123!")

        # Create with copy_to_student_ids
        create_res = self.client.post(
            "/api/v1/tasks/",
            {
                "student_id": str(self.student_a.id),
                "subtest_id": "pu",
                "due_date": self.due_midweek.isoformat(),
                "title": "Paket Deduktif #01",
                "instructions": "Kerjakan semua",
                "weight": 2,
                "copy_to_student_ids": [str(self.student_b.id)],
            },
            format="json",
        )
        self.assertEqual(create_res.status_code, 201)
        self.assertEqual(create_res.data["copied_count"], 1)
        task_a_id = create_res.data["task"]["id"]
        self.assertEqual(
            Task.objects.filter(title="Paket Deduktif #01").count(), 2
        )

        # Mark student_a's task approved — moving approved task must fail
        Task.objects.filter(id=task_a_id).update(status=Task.Status.APPROVED)
        move_approved_res = self.client.post(
            f"/api/v1/tasks/{task_a_id}/move-forward/",
            {},
            format="json",
        )
        self.assertEqual(move_approved_res.status_code, 400)

        # Duplicate week -> shifts due_date by +7 days and resets status to todo
        next_week = self.week_start + timedelta(days=7)
        dup_res = self.client.post(
            "/api/v1/tasks/duplicate-week/",
            {
                "student_id": str(self.student_a.id),
                "source_week": self.week_start.isoformat(),
                "target_week": next_week.isoformat(),
            },
            format="json",
        )
        self.assertEqual(dup_res.status_code, 201)
        self.assertEqual(dup_res.data["duplicated_count"], 1)
        cloned = dup_res.data["tasks"][0]
        self.assertEqual(cloned["status"], Task.Status.TODO)
        self.assertEqual(cloned["week_start"], next_week.isoformat())
        cloned_due = datetime.fromisoformat(cloned["due_date_wib"])
        self.assertEqual(cloned_due.date(), self.due_midweek.date() + timedelta(days=7))

        # Empty source week duplicate returns 400
        empty_dup = self.client.post(
            "/api/v1/tasks/duplicate-week/",
            {
                "student_id": str(self.student_a.id),
                "source_week": date(2026, 1, 5).isoformat(),
                "target_week": date(2026, 1, 12).isoformat(),
            },
            format="json",
        )
        self.assertEqual(empty_dup.status_code, 400)

        # Move unfinished task forward
        move_res = self.client.post(
            f"/api/v1/tasks/{cloned['id']}/move-forward/",
            {},
            format="json",
        )
        self.assertEqual(move_res.status_code, 200)
        self.assertEqual(
            move_res.data["week_start"],
            (next_week + timedelta(days=7)).isoformat(),
        )
        self.assertEqual(
            datetime.fromisoformat(move_res.data["due_date_wib"]).date(),
            self.due_midweek.date() + timedelta(days=14),
        )
