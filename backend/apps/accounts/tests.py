"""Comprehensive M1 tests for HttpOnly JWT cookie auth, invite activation, and RBAC."""
from datetime import timedelta
from types import SimpleNamespace

from django.test import RequestFactory, TestCase
from django.utils import timezone
from rest_framework.test import APIClient, APITestCase

from apps.accounts.models import InviteToken, User
from apps.accounts.services import create_invite_token
from apps.core.permissions import IsOwnerOrMentor, StudentScopedQuerysetMixin


class AuthCookieFlowTests(APITestCase):
    def setUp(self):
        self.mentor = User.objects.create_superuser(
            email="mentor@test.local",
            password="MentorPassword123!",
            full_name="Kak Naura",
        )
        self.student_a = User.objects.create_user(
            email="raka@test.local",
            password="StudentPassword123!",
            full_name="Raka Pratama",
            role=User.Role.STUDENT,
        )
        self.student_b = User.objects.create_user(
            email="nadia@test.local",
            password="StudentPassword123!",
            full_name="Nadia Putri",
            role=User.Role.STUDENT,
        )

    def test_unauthenticated_requests_return_401(self):
        self.assertEqual(self.client.get("/api/v1/auth/me/").status_code, 401)
        self.assertEqual(self.client.get("/api/v1/admin/students/").status_code, 401)

    def test_login_sets_httponly_cookies_and_me_works_without_bearer(self):
        res = self.client.post(
            "/api/v1/auth/login/",
            {"email": "RAKA@test.local", "password": "StudentPassword123!"},
            format="json",
        )
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["user"]["email"], "raka@test.local")
        self.assertEqual(res.data["user"]["role"], "student")
        self.assertIn("st_access", res.cookies)
        self.assertIn("st_refresh", res.cookies)
        self.assertTrue(res.cookies["st_access"]["httponly"])
        self.assertTrue(res.cookies["st_refresh"]["httponly"])

        me_res = self.client.get("/api/v1/auth/me/")
        self.assertEqual(me_res.status_code, 200)
        self.assertEqual(me_res.data["user"]["email"], "raka@test.local")

    def test_invalid_password_and_inactive_user_rejected(self):
        bad_res = self.client.post(
            "/api/v1/auth/login/",
            {"email": "raka@test.local", "password": "WrongPassword!"},
            format="json",
        )
        self.assertEqual(bad_res.status_code, 400)
        self.assertNotIn("st_access", bad_res.cookies)

        self.student_a.is_active = False
        self.student_a.save()
        inactive_res = self.client.post(
            "/api/v1/auth/login/",
            {"email": "raka@test.local", "password": "StudentPassword123!"},
            format="json",
        )
        self.assertEqual(inactive_res.status_code, 400)
        self.assertNotIn("st_access", inactive_res.cookies)

    def test_refresh_rotates_cookies_and_invalid_refresh_returns_401(self):
        self.client.post(
            "/api/v1/auth/login/",
            {"email": "raka@test.local", "password": "StudentPassword123!"},
            format="json",
        )
        old_access = self.client.cookies["st_access"].value

        refresh_res = self.client.post("/api/v1/auth/refresh/")
        self.assertEqual(refresh_res.status_code, 200)
        self.assertIn("st_access", refresh_res.cookies)
        self.assertIn("st_refresh", refresh_res.cookies)
        self.assertTrue(refresh_res.cookies["st_access"]["httponly"])
        self.assertTrue(bool(old_access))

        bad_client = APIClient()
        bad_client.cookies["st_refresh"] = "not-a-real-token"
        bad_res = bad_client.post("/api/v1/auth/refresh/")
        self.assertEqual(bad_res.status_code, 401)

    def test_logout_clears_cookies(self):
        self.client.post(
            "/api/v1/auth/login/",
            {"email": "raka@test.local", "password": "StudentPassword123!"},
            format="json",
        )
        logout_res = self.client.post("/api/v1/auth/logout/")
        self.assertEqual(logout_res.status_code, 200)
        self.assertEqual(logout_res.cookies["st_access"].value, "")
        self.assertEqual(logout_res.cookies["st_refresh"].value, "")
        self.assertEqual(self.client.get("/api/v1/auth/me/").status_code, 401)

    def test_student_forbidden_from_admin_student_endpoints(self):
        self.client.post(
            "/api/v1/auth/login/",
            {"email": "raka@test.local", "password": "StudentPassword123!"},
            format="json",
        )
        self.assertEqual(self.client.get("/api/v1/admin/students/").status_code, 403)
        self.assertEqual(
            self.client.post(
                "/api/v1/admin/students/",
                {"email": "new@test.local", "full_name": "Baru"},
                format="json",
            ).status_code,
            403,
        )
        self.assertEqual(
            self.client.patch(
                f"/api/v1/admin/students/{self.student_b.id}/",
                {"full_name": "Hacked"},
                format="json",
            ).status_code,
            403,
        )

    def test_mentor_invite_and_student_activation_flow(self):
        # Mentor logs in and creates an invited student
        login_res = self.client.post(
            "/api/v1/auth/login/",
            {"email": "mentor@test.local", "password": "MentorPassword123!"},
            format="json",
        )
        self.assertEqual(login_res.status_code, 200)

        create_res = self.client.post(
            "/api/v1/admin/students/",
            {
                "email": "bima@test.local",
                "full_name": "Bima Aditya",
                "avatar_color": "#DC3E55",
            },
            format="json",
        )
        self.assertEqual(create_res.status_code, 201)
        self.assertTrue(create_res.data["student"]["has_pending_invite"])
        raw_token = create_res.data["invite_token"]
        self.assertIn(f"/activate?token={raw_token}", create_res.data["invite_url"])

        # Student activates account in a fresh client
        student_client = APIClient()
        act_res = student_client.post(
            "/api/v1/auth/activate/",
            {"token": raw_token, "password": "BimaStrongPassword99!"},
            format="json",
        )
        self.assertEqual(act_res.status_code, 200)
        self.assertEqual(act_res.data["user"]["email"], "bima@test.local")
        self.assertIn("st_access", act_res.cookies)
        self.assertEqual(student_client.get("/api/v1/auth/me/").status_code, 200)

        # Reusing the same token must fail
        reuse_res = APIClient().post(
            "/api/v1/auth/activate/",
            {"token": raw_token, "password": "AnotherPassword99!"},
            format="json",
        )
        self.assertEqual(reuse_res.status_code, 400)

        # Expired token must fail
        bima = User.objects.get(email="bima@test.local")
        invite, expired_raw = create_invite_token(bima)
        InviteToken.objects.filter(id=invite.id).update(
            expires_at=timezone.now() - timedelta(minutes=5)
        )
        expired_res = APIClient().post(
            "/api/v1/auth/activate/",
            {"token": expired_raw, "password": "AnotherPassword99!"},
            format="json",
        )
        self.assertEqual(expired_res.status_code, 400)

        # Mentor can regenerate invite via PATCH
        regen_res = self.client.patch(
            f"/api/v1/admin/students/{bima.id}/",
            {"regenerate_invite": True, "full_name": "Bima Aditya S."},
            format="json",
        )
        self.assertEqual(regen_res.status_code, 200)
        self.assertEqual(regen_res.data["student"]["full_name"], "Bima Aditya S.")
        self.assertTrue(bool(regen_res.data.get("invite_token")))


class RbacHelperTests(TestCase):
    def setUp(self):
        self.factory = RequestFactory()
        self.mentor = User.objects.create_superuser(
            email="m@test.local",
            password="MentorPassword123!",
            full_name="Kak Naura",
        )
        self.student_a = User.objects.create_user(
            email="a@test.local",
            password="StudentPassword123!",
            full_name="Siswa A",
            role=User.Role.STUDENT,
        )
        self.student_b = User.objects.create_user(
            email="b@test.local",
            password="StudentPassword123!",
            full_name="Siswa B",
            role=User.Role.STUDENT,
        )

    def test_is_owner_or_mentor_permission(self):
        perm = IsOwnerOrMentor()
        obj_b = SimpleNamespace(student_id=self.student_b.id)

        req_a = self.factory.get("/")
        req_a.user = self.student_a
        self.assertFalse(perm.has_object_permission(req_a, None, obj_b))
        self.assertFalse(perm.has_object_permission(req_a, None, self.student_b))
        self.assertTrue(perm.has_object_permission(req_a, None, self.student_a))

        req_m = self.factory.get("/")
        req_m.user = self.mentor
        self.assertTrue(perm.has_object_permission(req_m, None, obj_b))
        self.assertTrue(perm.has_object_permission(req_m, None, self.student_b))

    def test_student_scoped_queryset_mixin(self):
        mixin = StudentScopedQuerysetMixin()
        qs = User.objects.filter(role=User.Role.STUDENT)

        student_qs = mixin.get_scoped_queryset(qs, self.student_a, student_field="pk")
        self.assertEqual(list(student_qs.values_list("email", flat=True)), ["a@test.local"])

        mentor_qs = mixin.get_scoped_queryset(qs, self.mentor, student_field="pk")
        self.assertEqual(mentor_qs.count(), 2)
