"""CSV-backed storage with schema migration, formula-injection sanitization, and thread safety."""

from datetime import date, datetime, timezone
import secrets
import threading
from typing import Any, Optional

import pandas as pd

from backend import config
from backend.security import hash_password, sanitize_csv_cell, verify_password

_csv_lock = threading.Lock()

USER_COLUMNS = ["name", "email", "password", "phone", "joined"]
APPOINTMENT_COLUMNS = [
    "Booking_ID",
    "User_Email",
    "Created_At",
    "Farmer_Name",
    "Phone",
    "Location",
    "Crop_Disease",
    "Doctor",
    "Appointment_Date",
    "Time_Slot",
    "Status",
]
SCAN_COLUMNS = ["Scan_ID", "User_Email", "Created_At", "Crop", "Class_Name", "Severity", "Confidence"]


def _read_csv_safe(path, expected_cols: list[str]) -> pd.DataFrame:
    if not path.exists() or path.stat().st_size == 0:
        return pd.DataFrame(columns=expected_cols)
    try:
        return pd.read_csv(path, dtype=str).fillna("")
    except pd.errors.EmptyDataError:
        return pd.DataFrame(columns=expected_cols)


def get_user_by_email(email: str) -> Optional[dict[str, str]]:
    normalized = email.strip().lower()
    with _csv_lock:
        df = _read_csv_safe(config.USERS_CSV, USER_COLUMNS)
    if df.empty or "email" not in df.columns:
        return None
    matches = df[df["email"].str.strip().str.lower() == normalized]
    if matches.empty:
        return None
    return matches.iloc[0].to_dict()


def create_user(name: str, email: str, password: str, phone: str) -> dict[str, str]:
    normalized = email.strip().lower()
    record = {
        "name": sanitize_csv_cell(name.strip()),
        "email": sanitize_csv_cell(normalized),
        "password": hash_password(password),
        "phone": sanitize_csv_cell(phone.strip()),
        "joined": str(date.today()),
    }
    with _csv_lock:
        df = _read_csv_safe(config.USERS_CSV, USER_COLUMNS)
        if not df.empty and (df["email"].str.strip().str.lower() == normalized).any():
            raise ValueError("An account with this email already exists.")
        df = pd.concat([df, pd.DataFrame([record])], ignore_index=True)
        df.to_csv(config.USERS_CSV, index=False)
    return {"name": record["name"], "email": normalized, "phone": record["phone"], "joined": record["joined"]}


def authenticate_user(email: str, password: str) -> Optional[dict[str, str]]:
    user = get_user_by_email(email)
    if not user:
        return None
    if not verify_password(password, user.get("password", "")):
        return None
    return {"name": user["name"], "email": user["email"].strip().lower(), "role": "user"}


def get_or_create_google_user(email: str, name: str) -> dict[str, str]:
    """Return existing user or create a new account for a verified Google Sign-In user."""
    normalized = email.strip().lower()
    existing = get_user_by_email(normalized)
    if existing:
        return {"name": existing["name"], "email": normalized, "role": "user"}

    # Store an unguessable random bcrypt hash so password login remains disabled unless reset
    random_secret = secrets.token_urlsafe(32)
    created = create_user(name=name or normalized.split("@")[0], email=normalized, password=random_secret, phone="")
    return {"name": created["name"], "email": normalized, "role": "user"}


def list_users_public() -> list[dict[str, str]]:
    """Return registered users without exposing password hashes."""
    with _csv_lock:
        df = _read_csv_safe(config.USERS_CSV, USER_COLUMNS)
    if df.empty:
        return []
    safe_cols = [c for c in ["name", "email", "phone", "joined"] if c in df.columns]
    return df[safe_cols].to_dict(orient="records")


def _normalize_appointments_df(df: pd.DataFrame) -> pd.DataFrame:
    """Normalize legacy appointments.csv where column 2 was named 'Date' instead of 'User_Email'."""
    if df.empty:
        return pd.DataFrame(columns=APPOINTMENT_COLUMNS)
    if "User_Email" not in df.columns and "Date" in df.columns:
        df = df.rename(columns={"Date": "User_Email"})
    for col in APPOINTMENT_COLUMNS:
        if col not in df.columns:
            df[col] = ""
    return df[APPOINTMENT_COLUMNS]


def create_appointment(
    user_email: str,
    farmer_name: str,
    phone: str,
    location: str,
    crop_disease: str,
    doctor: str,
    appt_date: str,
    time_slot: str,
) -> dict[str, str]:
    booking_id = f"BK{datetime.now().strftime('%Y%m%d%H%M%S')}"
    record = {
        "Booking_ID": booking_id,
        "User_Email": sanitize_csv_cell(user_email.strip().lower()),
        "Created_At": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "Farmer_Name": sanitize_csv_cell(farmer_name.strip()),
        "Phone": sanitize_csv_cell(phone.strip()),
        "Location": sanitize_csv_cell(location.strip()),
        "Crop_Disease": sanitize_csv_cell(crop_disease.strip()),
        "Doctor": sanitize_csv_cell(doctor.strip()),
        "Appointment_Date": sanitize_csv_cell(appt_date),
        "Time_Slot": sanitize_csv_cell(time_slot),
        "Status": "Confirmed",
    }
    with _csv_lock:
        df = _normalize_appointments_df(_read_csv_safe(config.APPOINTMENTS_CSV, APPOINTMENT_COLUMNS))
        df = pd.concat([df, pd.DataFrame([record])], ignore_index=True)
        df.to_csv(config.APPOINTMENTS_CSV, index=False)
    return record


def list_appointments(user_email: Optional[str] = None) -> list[dict[str, str]]:
    with _csv_lock:
        df = _normalize_appointments_df(_read_csv_safe(config.APPOINTMENTS_CSV, APPOINTMENT_COLUMNS))
    if df.empty:
        return []
    if user_email is not None:
        normalized = user_email.strip().lower()
        df = df[df["User_Email"].str.strip().str.lower() == normalized]
    return df.iloc[::-1].to_dict(orient="records")


def record_scan(user_email: str, crop: str, class_name: str, severity: str, confidence: float) -> dict[str, Any]:
    scan_id = f"SC{datetime.now().strftime('%Y%m%d%H%M%S%f')[:18]}"
    record = {
        "Scan_ID": scan_id,
        "User_Email": sanitize_csv_cell(user_email.strip().lower()),
        "Created_At": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "Crop": sanitize_csv_cell(crop),
        "Class_Name": sanitize_csv_cell(class_name),
        "Severity": sanitize_csv_cell(severity),
        "Confidence": f"{confidence:.2f}",
    }
    with _csv_lock:
        df = _read_csv_safe(config.SCANS_CSV, SCAN_COLUMNS)
        df = pd.concat([df, pd.DataFrame([record])], ignore_index=True)
        df.to_csv(config.SCANS_CSV, index=False)
    return record


def list_scans(user_email: Optional[str] = None) -> list[dict[str, str]]:
    with _csv_lock:
        df = _read_csv_safe(config.SCANS_CSV, SCAN_COLUMNS)
    if df.empty:
        return []
    if user_email is not None:
        normalized = user_email.strip().lower()
        df = df[df["User_Email"].str.strip().str.lower() == normalized]
    return df.iloc[::-1].to_dict(orient="records")
