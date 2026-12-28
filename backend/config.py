"""Application configuration loaded from environment variables."""

import os
import secrets
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env", interpolate=False)

MODEL_PATH = Path(os.getenv("MODEL_PATH", str(BASE_DIR / "plant_model.h5")))
USERS_CSV = Path(os.getenv("USERS_CSV", str(BASE_DIR / "users.csv")))
APPOINTMENTS_CSV = Path(os.getenv("APPOINTMENTS_CSV", str(BASE_DIR / "appointments.csv")))
SCANS_CSV = Path(os.getenv("SCANS_CSV", str(BASE_DIR / "scans.csv")))

SENDER_EMAIL = os.getenv("SENDER_EMAIL", "").strip()
SENDER_APP_PASSWORD = os.getenv("SENDER_APP_PASSWORD", "").strip()

ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "admin@krishirakshak.com").strip().lower()
ADMIN_PASSWORD_BCRYPT = os.getenv("ADMIN_PASSWORD_BCRYPT", "").strip()
ADMIN_PASSWORD_DEV = os.getenv("ADMIN_PASSWORD", "").strip()

_env_jwt_secret = os.getenv("JWT_SECRET", "").strip()
JWT_SECRET = _env_jwt_secret if _env_jwt_secret else secrets.token_urlsafe(32)
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_HOURS = int(os.getenv("JWT_EXPIRE_HOURS", "24"))
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "").strip()

CORS_ORIGINS = [
    origin.strip()
    for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    if origin.strip()
]

MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB
MAX_IMAGE_PIXELS = 25_000_000  # 25 MP decompression bomb guard
