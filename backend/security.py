"""Security utilities: bcrypt hashing, JWT auth, rate limiting, and CSV sanitization."""

from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone
import hashlib
import hmac
import time
from typing import Optional

import bcrypt
import jwt

from backend import config

_CSV_FORMULA_PREFIXES = ("=", "+", "-", "@", "\t", "\r")


def hash_password(password: str) -> str:
    """Hash a plaintext password with a per-password bcrypt salt."""
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def verify_password(password: str, stored_hash: str) -> bool:
    """Verify password against a bcrypt hash (or legacy 64-char SHA-256 hex hash)."""
    if not password or not stored_hash:
        return False
    if stored_hash.startswith("$2"):
        try:
            return bcrypt.checkpw(password.encode("utf-8"), stored_hash.encode("utf-8"))
        except ValueError:
            return False
    # Legacy SHA-256 hex support for migrating existing users.csv entries
    if len(stored_hash) == 64:
        candidate = hashlib.sha256(password.encode("utf-8")).hexdigest()
        return hmac.compare_digest(candidate, stored_hash)
    return False


def create_access_token(email: str, name: str, role: str) -> str:
    """Create a signed JWT access token."""
    now = datetime.now(timezone.utc)
    payload = {
        "sub": email,
        "name": name,
        "role": role,
        "iat": now,
        "exp": now + timedelta(hours=config.JWT_EXPIRE_HOURS),
    }
    return jwt.encode(payload, config.JWT_SECRET, algorithm=config.JWT_ALGORITHM)


def decode_access_token(token: str) -> Optional[dict]:
    """Decode and validate a JWT token, returning claims or None."""
    try:
        return jwt.decode(token, config.JWT_SECRET, algorithms=[config.JWT_ALGORITHM])
    except jwt.PyJWTError:
        return None


def sanitize_csv_cell(value: object) -> str:
    """Neutralize CSV formula injection by prefixing dangerous leading characters."""
    text = "" if value is None else str(value)
    if text and text[0] in _CSV_FORMULA_PREFIXES:
        return "'" + text
    return text


class LoginRateLimiter:
    """Simple sliding-window rate limiter for failed login attempts."""

    def __init__(self, max_attempts: int = 5, window_seconds: int = 60):
        self.max_attempts = max_attempts
        self.window_seconds = window_seconds
        self._attempts: dict[str, deque[float]] = defaultdict(deque)

    def _prune(self, key: str, now: float) -> None:
        cutoff = now - self.window_seconds
        dq = self._attempts[key]
        while dq and dq[0] < cutoff:
            dq.popleft()

    def is_blocked(self, key: str, now: Optional[float] = None) -> bool:
        current = time.monotonic() if now is None else now
        self._prune(key, current)
        return len(self._attempts[key]) >= self.max_attempts

    def record_failure(self, key: str, now: Optional[float] = None) -> None:
        current = time.monotonic() if now is None else now
        self._prune(key, current)
        self._attempts[key].append(current)

    def reset(self, key: str) -> None:
        self._attempts.pop(key, None)
