"""Weighted weekly progress & 10-block segmented bar math (PRD §3.2)."""
from __future__ import annotations

from collections.abc import Iterable
from typing import Any


def _get_field(task: Any, field: str) -> Any:
    if isinstance(task, dict):
        return task[field]
    return getattr(task, field)


def calculate_weekly_progress(tasks: Iterable[Any]) -> dict[str, Any]:
    """
    Compute weighted progress for a student's tasks in a single week.

    Rules:
    - If total_weight == 0 -> empty_week=True, approved_pct=None, waiting_pct=None
      (UI must display "Belum ada rencana minggu ini" and "—", NEVER "0%").
    - Submitting a task (status="submitted") adds waiting_blocks (Gold) ONLY;
      it MUST NOT increase approved_pct.
    - Only status="approved" increases approved_pct and approved_blocks.
    """
    task_list = list(tasks)
    total_weight = sum(int(_get_field(t, "weight")) for t in task_list)
    approved_weight = sum(
        int(_get_field(t, "weight"))
        for t in task_list
        if _get_field(t, "status") == "approved"
    )
    waiting_weight = sum(
        int(_get_field(t, "weight"))
        for t in task_list
        if _get_field(t, "status") == "submitted"
    )

    if total_weight == 0:
        return {
            "total_weight": 0,
            "approved_weight": 0,
            "waiting_weight": 0,
            "empty_week": True,
            "approved_pct": None,
            "waiting_pct": None,
            "approved_blocks": 0,
            "waiting_blocks": 0,
            "is_complete": False,
        }

    approved_pct = round((approved_weight / total_weight) * 100)
    waiting_pct = round((waiting_weight / total_weight) * 100)

    approved_blocks = min(10, round((approved_weight / total_weight) * 10))
    waiting_blocks = round((waiting_weight / total_weight) * 10)
    if waiting_weight > 0 and waiting_blocks == 0 and approved_blocks < 10:
        waiting_blocks = 1
    if approved_blocks + waiting_blocks > 10:
        waiting_blocks = 10 - approved_blocks

    return {
        "total_weight": total_weight,
        "approved_weight": approved_weight,
        "waiting_weight": waiting_weight,
        "empty_week": False,
        "approved_pct": approved_pct,
        "waiting_pct": waiting_pct,
        "approved_blocks": approved_blocks,
        "waiting_blocks": waiting_blocks,
        "is_complete": approved_weight == total_weight,
    }
