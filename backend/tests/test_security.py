"""Unit tests for backend security helpers."""

from backend.security import (
    LoginRateLimiter,
    create_access_token,
    decode_access_token,
    hash_password,
    sanitize_csv_cell,
    verify_password,
)


def test_bcrypt_hash_and_verify():
    hashed = hash_password("StrongPass!42")
    assert hashed.startswith("$2")
    assert verify_password("StrongPass!42", hashed) is True
    assert verify_password("WrongPass", hashed) is False


def test_jwt_roundtrip_and_invalid():
    token = create_access_token("farmer@example.com", "Rana", "user")
    claims = decode_access_token(token)
    assert claims is not None
    assert claims["sub"] == "farmer@example.com"
    assert claims["role"] == "user"
    assert decode_access_token(token + "tampered") is None


def test_csv_formula_sanitization():
    assert sanitize_csv_cell("=CMD|'/C calc'!A0") == "'=CMD|'/C calc'!A0"
    assert sanitize_csv_cell("+12345") == "'+12345"
    assert sanitize_csv_cell("-1+1") == "'-1+1"
    assert sanitize_csv_cell("@SUM(A1:A2)") == "'@SUM(A1:A2)"
    assert sanitize_csv_cell("Yelahanka") == "Yelahanka"


def test_login_rate_limiter():
    limiter = LoginRateLimiter(max_attempts=3, window_seconds=60)
    key = "test@example.com"
    assert limiter.is_blocked(key, now=100.0) is False
    limiter.record_failure(key, now=101.0)
    limiter.record_failure(key, now=102.0)
    assert limiter.is_blocked(key, now=103.0) is False
    limiter.record_failure(key, now=104.0)
    assert limiter.is_blocked(key, now=105.0) is True
    assert limiter.is_blocked(key, now=165.0) is False
