"""Read-only API views for UTBK subtests."""
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Subtest
from .serializers import SubtestSerializer


class SubtestListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        subtests = Subtest.objects.all().order_by("sort_order")
        return Response(SubtestSerializer(subtests, many=True).data, status=status.HTTP_200_OK)
