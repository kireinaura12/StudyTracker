"""Authentication, invite activation, and mentor student management API views."""
from django.conf import settings
from django.db import transaction
from django.db.models import Exists, OuterRef
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from apps.core.permissions import IsMentor

from .models import InviteToken, User
from .serializers import (
    ActivateInviteSerializer,
    CreateStudentSerializer,
    LoginSerializer,
    StudentAdminListSerializer,
    UpdateStudentSerializer,
    UserProfileSerializer,
)
from .services import (
    build_invite_url,
    clear_jwt_cookies,
    create_invite_token,
    set_jwt_cookies,
    set_jwt_cookies_from_refresh,
)


def _drive_connected_status() -> bool:
    """Placeholder until M3 introduces DriveConnection."""
    return False


class LoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        response = Response(
            {
                "user": UserProfileSerializer(user).data,
                "drive_connected": _drive_connected_status(),
            },
            status=status.HTTP_200_OK,
        )
        return set_jwt_cookies(response, user)


class RefreshView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        refresh_cookie_name = settings.SIMPLE_JWT.get("JWT_COOKIE_REFRESH", "st_refresh")
        raw_refresh = request.COOKIES.get(refresh_cookie_name)
        if not raw_refresh:
            response = Response(
                {"detail": "Sesi berakhir. Silakan masuk kembali."},
                status=status.HTTP_401_UNAUTHORIZED,
            )
            return clear_jwt_cookies(response)

        try:
            old_refresh = RefreshToken(raw_refresh)
            user_id = old_refresh.get("user_id")
            user = User.objects.filter(id=user_id, is_active=True).first()
            if user is None:
                raise TokenError("User not found or inactive")
        except TokenError:
            response = Response(
                {"detail": "Token tidak valid atau kedaluwarsa. Silakan masuk kembali."},
                status=status.HTTP_401_UNAUTHORIZED,
            )
            return clear_jwt_cookies(response)

        if settings.SIMPLE_JWT.get("ROTATE_REFRESH_TOKENS", True):
            new_refresh = RefreshToken.for_user(user)
        else:
            new_refresh = old_refresh

        response = Response(
            {"detail": "Token diperbarui."},
            status=status.HTTP_200_OK,
        )
        return set_jwt_cookies_from_refresh(response, new_refresh)


class LogoutView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        response = Response(
            {"detail": "Berhasil keluar."},
            status=status.HTTP_200_OK,
        )
        return clear_jwt_cookies(response)


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(
            {
                "user": UserProfileSerializer(request.user).data,
                "drive_connected": _drive_connected_status(),
            },
            status=status.HTTP_200_OK,
        )


class ActivateInviteView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    @transaction.atomic
    def post(self, request):
        serializer = ActivateInviteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        invite: InviteToken = serializer.validated_data["invite"]
        password: str = serializer.validated_data["password"]

        user = invite.user
        user.set_password(password)
        user.is_active = True
        user.save(update_fields=["password", "is_active"])

        invite.used_at = timezone.now()
        invite.save(update_fields=["used_at"])

        response = Response(
            {
                "user": UserProfileSerializer(user).data,
                "drive_connected": _drive_connected_status(),
            },
            status=status.HTTP_200_OK,
        )
        return set_jwt_cookies(response, user)


class AdminStudentListCreateView(APIView):
    permission_classes = [IsAuthenticated, IsMentor]

    def get(self, request):
        now = timezone.now()
        pending_qs = InviteToken.objects.filter(
            user=OuterRef("pk"),
            used_at__isnull=True,
            expires_at__gt=now,
        )
        students = (
            User.objects.filter(role=User.Role.STUDENT)
            .annotate(has_pending_invite_annotated=Exists(pending_qs))
            .order_by("full_name")
        )
        return Response(
            StudentAdminListSerializer(students, many=True).data,
            status=status.HTTP_200_OK,
        )

    @transaction.atomic
    def post(self, request):
        serializer = CreateStudentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        raw_password = data.get("password") or None

        user = User.objects.create_user(
            email=data["email"],
            password=raw_password,
            full_name=data["full_name"],
            role=User.Role.STUDENT,
            avatar_color=data.get("avatar_color", "#4B50B8"),
            is_active=True,
        )

        invite_token = None
        invite_url = None
        if not raw_password:
            _, invite_token = create_invite_token(user)
            invite_url = build_invite_url(invite_token)

        return Response(
            {
                "student": StudentAdminListSerializer(user).data,
                "invite_token": invite_token,
                "invite_url": invite_url,
            },
            status=status.HTTP_201_CREATED,
        )


class AdminStudentDetailView(APIView):
    permission_classes = [IsAuthenticated, IsMentor]

    def _get_student(self, pk):
        return get_object_or_404(User, pk=pk, role=User.Role.STUDENT)

    def get(self, request, pk):
        student = self._get_student(pk)
        return Response(
            StudentAdminListSerializer(student).data,
            status=status.HTTP_200_OK,
        )

    @transaction.atomic
    def patch(self, request, pk):
        student = self._get_student(pk)
        serializer = UpdateStudentSerializer(student, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        regenerate_invite = serializer.validated_data.pop("regenerate_invite", False)
        serializer.save()

        payload = {
            "student": StudentAdminListSerializer(student).data,
        }
        if regenerate_invite:
            _, raw_token = create_invite_token(student)
            payload["invite_token"] = raw_token
            payload["invite_url"] = build_invite_url(raw_token)
            payload["student"] = StudentAdminListSerializer(student).data

        return Response(payload, status=status.HTTP_200_OK)
