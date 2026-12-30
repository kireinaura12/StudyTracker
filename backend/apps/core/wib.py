"""WIB (Asia/Jakarta, UTC+7) date and Monday–Sunday week boundary helpers."""
from __future__ import annotations

from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

WIB = ZoneInfo("Asia/Jakarta")


def get_wib_now() -> datetime:
    """Return current timezone-aware datetime in WIB."""
    return datetime.now(tz=WIB)


def get_wib_today() -> date:
    """Return today's calendar date in WIB."""
    return get_wib_now().date()


def to_wib_date(target: date | datetime) -> date:
    """Convert a date or datetime to its calendar date in WIB."""
    if isinstance(target, datetime):
        if target.tzinfo is None:
            return target.replace(tzinfo=WIB).date()
        return target.astimezone(WIB).date()
    return target


def get_week_start(target: date | datetime | None = None) -> date:
    """Return the Monday date of the week containing `target` in WIB."""
    if target is None:
        base_date = get_wib_today()
    else:
        base_date = to_wib_date(target)
    return base_date - timedelta(days=base_date.weekday())


def get_week_end(week_start: date) -> datetime:
    """Return Sunday 23:59:59.999999 WIB for the week starting on `week_start`."""
    sunday = week_start + timedelta(days=6)
    return datetime.combine(sunday, time(23, 59, 59, 999999), tzinfo=WIB)


def days_until_date(target_date: date, today: date | None = None) -> int:
    """Return non-negative number of days remaining until `target_date` in WIB."""
    ref = today if today is not None else get_wib_today()
    return max((target_date - ref).days, 0)
