"""Core API endpoints."""
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.curriculum.models import Subtest
from apps.goals.models import Program, University


class HealthCheckView(APIView):
    """Public health endpoint confirming API, DB, timezone, and seed counts."""

    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        return Response(
            {
                "status": "ok",
                "app": "Study Tracker",
                "timezone": "Asia/Jakarta",
                "subtests_count": Subtest.objects.count(),
                "universities_count": University.objects.count(),
                "programs_count": Program.objects.count(),
            }
        )
