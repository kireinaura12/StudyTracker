"""Development settings."""
from .base import *  # noqa: F401,F403

DEBUG = True
SIMPLE_JWT["JWT_COOKIE_SECURE"] = False  # noqa: F405
