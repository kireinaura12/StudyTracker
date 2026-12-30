"""Serializers for UTBK-SNBT 2027 subtests."""
from rest_framework import serializers

from .models import Subtest


class SubtestSerializer(serializers.ModelSerializer):
    duration_minutes = serializers.FloatField()

    class Meta:
        model = Subtest
        fields = (
            "id",
            "group_name",
            "name",
            "question_count",
            "duration_minutes",
            "description",
            "example_skills",
            "sort_order",
        )
        read_only_fields = fields
