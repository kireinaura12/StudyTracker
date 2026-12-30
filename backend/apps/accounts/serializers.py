"""DRF serializers for authentication, invite activation, and mentor student management."""
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils import timezone
from rest_framework import serializers

from .models import InviteToken, User
from .services import hash_invite_token


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = (
            "id",
            "email",
            "role",
            "full_name",
            "initials",
            "avatar_color",
            "is_active",
            "created_at",
        )
        read_only_fields = fields


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        email = attrs["email"].strip().lower()
        password = attrs["password"]

        existing = User.objects.filter(email=email).first()
        if existing is not None and not existing.is_active:
            raise serializers.ValidationError(
                {"detail": "Akun tidak aktif. Hubungi pembimbing."}
            )

        user = authenticate(
            request=self.context.get("request"),
            email=email,
            password=password,
        )
        if user is None:
            raise serializers.ValidationError(
                {"detail": "Email atau kata sandi salah."}
            )
        if not user.is_active:
            raise serializers.ValidationError(
                {"detail": "Akun tidak aktif. Hubungi pembimbing."}
            )

        attrs["user"] = user
        return attrs


class ActivateInviteSerializer(serializers.Serializer):
    token = serializers.CharField(write_only=True, trim_whitespace=True)
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        raw_token = attrs["token"]
        password = attrs["password"]

        token_hash = hash_invite_token(raw_token)
        now = timezone.now()
        invite = (
            InviteToken.objects.select_related("user")
            .filter(
                token_hash=token_hash,
                used_at__isnull=True,
                expires_at__gt=now,
            )
            .first()
        )
        if invite is None:
            raise serializers.ValidationError(
                {"token": "Tautan undangan tidak valid atau sudah kedaluwarsa."}
            )

        try:
            validate_password(password, user=invite.user)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"password": list(exc.messages)}) from exc

        attrs["invite"] = invite
        return attrs


class StudentAdminListSerializer(UserProfileSerializer):
    has_pending_invite = serializers.SerializerMethodField()

    class Meta(UserProfileSerializer.Meta):
        fields = UserProfileSerializer.Meta.fields + ("has_pending_invite",)
        read_only_fields = fields

    def get_has_pending_invite(self, obj: User) -> bool:
        if hasattr(obj, "has_pending_invite_annotated"):
            return bool(obj.has_pending_invite_annotated)
        return InviteToken.objects.filter(
            user=obj,
            used_at__isnull=True,
            expires_at__gt=timezone.now(),
        ).exists()


class CreateStudentSerializer(serializers.Serializer):
    email = serializers.EmailField()
    full_name = serializers.CharField(max_length=150)
    avatar_color = serializers.CharField(max_length=16, required=False, default="#4B50B8")
    password = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=True,
        trim_whitespace=False,
    )

    def validate_email(self, value: str) -> str:
        normalized = value.strip().lower()
        if User.objects.filter(email=normalized).exists():
            raise serializers.ValidationError("Email ini sudah terdaftar.")
        return normalized

    def validate_full_name(self, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError("Nama lengkap wajib diisi.")
        return cleaned

    def validate_password(self, value: str) -> str:
        if value:
            try:
                validate_password(value)
            except DjangoValidationError as exc:
                raise serializers.ValidationError(list(exc.messages)) from exc
        return value


class UpdateStudentSerializer(serializers.ModelSerializer):
    regenerate_invite = serializers.BooleanField(required=False, default=False, write_only=True)

    class Meta:
        model = User
        fields = (
            "full_name",
            "initials",
            "avatar_color",
            "is_active",
            "regenerate_invite",
        )
        extra_kwargs = {
            "full_name": {"required": False},
            "initials": {"required": False},
            "avatar_color": {"required": False},
            "is_active": {"required": False},
        }
