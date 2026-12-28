"""API integration tests for auth, cross-user appointment isolation, and admin endpoints."""

import pytest
from fastapi.testclient import TestClient

from backend import config
from backend.main import app, _rate_limiter


@pytest.fixture()
def isolated_env(tmp_path, monkeypatch):
    monkeypatch.setattr(config, "USERS_CSV", tmp_path / "users.csv")
    monkeypatch.setattr(config, "APPOINTMENTS_CSV", tmp_path / "appointments.csv")
    monkeypatch.setattr(config, "SCANS_CSV", tmp_path / "scans.csv")
    monkeypatch.setattr(config, "ADMIN_EMAIL", "admin@krishirakshak.com")
    monkeypatch.setattr(config, "ADMIN_PASSWORD_DEV", "TestAdmin#2026")
    monkeypatch.setattr(config, "ADMIN_PASSWORD_BCRYPT", "")
    monkeypatch.setattr(config, "SENDER_EMAIL", "")
    monkeypatch.setattr(config, "SENDER_APP_PASSWORD", "")
    _rate_limiter._attempts.clear()
    return TestClient(app)


def test_signup_login_and_appointment_isolation(isolated_env: TestClient):
    r1 = isolated_env.post(
        "/api/auth/signup",
        json={"name": "Farmer One", "email": "f1@example.com", "phone": "9999999991", "password": "Password1"},
    )
    assert r1.status_code == 201
    token1 = r1.json()["token"]

    r2 = isolated_env.post(
        "/api/auth/signup",
        json={"name": "Farmer Two", "email": "f2@example.com", "phone": "9999999992", "password": "Password2"},
    )
    assert r2.status_code == 201
    token2 = r2.json()["token"]

    b1 = isolated_env.post(
        "/api/appointments",
        headers={"Authorization": f"Bearer {token1}"},
        json={
            "doctor_name": "Dr. R. K. Sharma",
            "farmer_name": "Farmer One",
            "phone": "9999999991",
            "location": "Yelahanka",
            "crop_disease": "Potato___Late_blight",
            "appointment_date": "2026-12-30",
            "time_slot": "10:00 AM",
        },
    )
    assert b1.status_code == 201
    assert "wa.me/917061060726" in b1.json()["whatsapp_url"]

    # Farmer Two must NOT see Farmer One's appointment
    appts2 = isolated_env.get("/api/appointments", headers={"Authorization": f"Bearer {token2}"})
    assert appts2.status_code == 200
    assert appts2.json()["appointments"] == []

    # Admin sees all appointments and users without password hashes
    adm = isolated_env.post(
        "/api/auth/login",
        json={"email": "admin@krishirakshak.com", "password": "TestAdmin#2026", "role": "admin"},
    )
    assert adm.status_code == 200
    admin_token = adm.json()["token"]

    users_resp = isolated_env.get("/api/admin/users", headers={"Authorization": f"Bearer {admin_token}"})
    assert users_resp.status_code == 200
    users = users_resp.json()["users"]
    assert len(users) == 2
    assert all("password" not in u for u in users)

    # Regular user cannot access /api/admin/users
    forbidden = isolated_env.get("/api/admin/users", headers={"Authorization": f"Bearer {token1}"})
    assert forbidden.status_code == 403


def test_google_auth_verifies_token_and_creates_user(isolated_env: TestClient, monkeypatch):
    monkeypatch.setattr(config, "GOOGLE_CLIENT_ID", "test-client-id.apps.googleusercontent.com")

    def fake_verify(token, _req, audience):
        assert audience == "test-client-id.apps.googleusercontent.com"
        if token == "valid-google-token":
            return {"email": "google.farmer@example.com", "name": "Google Farmer", "email_verified": True}
        raise ValueError("Invalid token")

    monkeypatch.setattr("backend.main.google_id_token.verify_oauth2_token", fake_verify)

    ok = isolated_env.post("/api/auth/google", json={"credential": "valid-google-token"})
    assert ok.status_code == 200
    assert ok.json()["user"]["email"] == "google.farmer@example.com"
    assert ok.json()["user"]["name"] == "Google Farmer"

    bad = isolated_env.post("/api/auth/google", json={"credential": "bad-google-token"})
    assert bad.status_code == 401

