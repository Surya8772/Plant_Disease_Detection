"""FastAPI backend for KrishiRakshak: auth, leaf disease inference, analytics, and appointments."""

from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
import logging
import re
import smtplib
import urllib.parse
from typing import Optional

from fastapi import Depends, FastAPI, File, Header, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token as google_id_token
from pydantic import BaseModel, Field

from backend import config, storage
from backend.model_service import CLASS_NAMES, DISEASE_INFO, ImageValidationError, predict_leaf
from backend.security import LoginRateLimiter, create_access_token, decode_access_token, verify_password
from doctors import DOCTORS

logger = logging.getLogger("krishirakshak")

app = FastAPI(title="KrishiRakshak API", version="2.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_rate_limiter = LoginRateLimiter(max_attempts=5, window_seconds=60)
_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class SignupRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=160)
    phone: str = Field(min_length=7, max_length=20)
    password: str = Field(min_length=6, max_length=128)


class LoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=160)
    password: str = Field(min_length=1, max_length=128)
    role: str = Field(default="user")


class GoogleAuthRequest(BaseModel):
    credential: str = Field(min_length=10)


class AppointmentRequest(BaseModel):
    doctor_name: str = Field(min_length=2, max_length=120)
    farmer_name: str = Field(min_length=2, max_length=100)
    phone: str = Field(min_length=7, max_length=20)
    location: str = Field(min_length=2, max_length=160)
    crop_disease: str = Field(min_length=2, max_length=120)
    appointment_date: str = Field(min_length=8, max_length=20)
    time_slot: str = Field(min_length=3, max_length=30)


def get_current_user(authorization: Optional[str] = Header(default=None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing authentication token.")
    token = authorization.removeprefix("Bearer ").strip()
    claims = decode_access_token(token)
    if not claims:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token.")
    return {"email": claims["sub"], "name": claims["name"], "role": claims["role"]}


def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required.")
    return user


def send_email_to_doctor(doctor_email: str, booking: dict) -> bool:
    """Send a single appointment notification email via Gmail SMTP if configured."""
    if not config.SENDER_EMAIL or not config.SENDER_APP_PASSWORD:
        logger.info("SMTP credentials not configured; skipping email dispatch for %s", booking["Booking_ID"])
        return False
    try:
        msg = MIMEMultipart()
        msg["From"] = config.SENDER_EMAIL
        msg["To"] = doctor_email
        msg["Subject"] = f"New Appointment - {booking['Crop_Disease']}"
        body = (
            f"Farmer: {booking['Farmer_Name']}\n"
            f"Phone: {booking['Phone']}\n"
            f"Location: {booking['Location']}\n"
            f"Disease: {booking['Crop_Disease']}\n"
            f"Date: {booking['Appointment_Date']} {booking['Time_Slot']}\n"
            f"Booking ID: {booking['Booking_ID']}"
        )
        msg.attach(MIMEText(body, "plain"))
        with smtplib.SMTP("smtp.gmail.com", 587, timeout=10) as server:
            server.starttls()
            server.login(config.SENDER_EMAIL, config.SENDER_APP_PASSWORD)
            server.send_message(msg)
        return True
    except Exception as exc:
        logger.warning("Failed to send appointment email for %s: %s", booking["Booking_ID"], exc)
        return False


def _verify_admin_credentials(email: str, password: str) -> bool:
    if email.strip().lower() != config.ADMIN_EMAIL:
        return False
    if config.ADMIN_PASSWORD_BCRYPT:
        return verify_password(password, config.ADMIN_PASSWORD_BCRYPT)
    if config.ADMIN_PASSWORD_DEV:
        return password == config.ADMIN_PASSWORD_DEV
    return False


@app.get("/api/health")
def health_check():
    return {"status": "ok", "classes": len(CLASS_NAMES)}


@app.post("/api/auth/signup", status_code=status.HTTP_201_CREATED)
def signup(payload: SignupRequest):
    if not _EMAIL_RE.match(payload.email.strip()):
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")
    try:
        user = storage.create_user(payload.name, payload.email, payload.password, payload.phone)
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    token = create_access_token(user["email"], user["name"], "user")
    return {"token": token, "user": {**user, "role": "user"}}


@app.post("/api/auth/login")
def login(payload: LoginRequest):
    key = f"{payload.role}:{payload.email.strip().lower()}"
    if _rate_limiter.is_blocked(key):
        raise HTTPException(status_code=429, detail="Too many failed login attempts. Try again in 60 seconds.")

    if payload.role == "admin":
        if not _verify_admin_credentials(payload.email, payload.password):
            _rate_limiter.record_failure(key)
            raise HTTPException(status_code=401, detail="Invalid admin credentials.")
        _rate_limiter.reset(key)
        token = create_access_token(config.ADMIN_EMAIL, "Admin", "admin")
        return {"token": token, "user": {"name": "Admin", "email": config.ADMIN_EMAIL, "role": "admin"}}

    user = storage.authenticate_user(payload.email, payload.password)
    if not user:
        _rate_limiter.record_failure(key)
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    _rate_limiter.reset(key)
    token = create_access_token(user["email"], user["name"], "user")
    return {"token": token, "user": user}


@app.post("/api/auth/google")
def google_auth(payload: GoogleAuthRequest):
    if not config.GOOGLE_CLIENT_ID:
        raise HTTPException(
            status_code=503,
            detail="Google Sign-In is not configured on the server. Set GOOGLE_CLIENT_ID in .env.",
        )
    try:
        info = google_id_token.verify_oauth2_token(
            payload.credential,
            google_requests.Request(),
            config.GOOGLE_CLIENT_ID,
        )
    except Exception as exc:
        raise HTTPException(status_code=401, detail="Invalid Google credential.") from exc

    if not info.get("email_verified") or not info.get("email"):
        raise HTTPException(status_code=401, detail="Google account email is not verified.")

    user = storage.get_or_create_google_user(email=info["email"], name=info.get("name", ""))
    token = create_access_token(user["email"], user["name"], "user")
    return {"token": token, "user": user}


@app.get("/api/doctors")
def get_doctors():
    return {"doctors": DOCTORS}


@app.get("/api/diseases")
def get_diseases():
    return {"classes": CLASS_NAMES, "diseases": DISEASE_INFO}


@app.post("/api/predict")
async def predict(file: UploadFile = File(...), user: dict = Depends(get_current_user)):
    raw = await file.read()
    try:
        result = predict_leaf(raw)
    except ImageValidationError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    storage.record_scan(
        user_email=user["email"],
        crop=result["info"]["crop"],
        class_name=result["class_name"],
        severity=result["info"]["severity"],
        confidence=result["confidence"],
    )
    return result


@app.post("/api/appointments", status_code=status.HTTP_201_CREATED)
def book_appointment(payload: AppointmentRequest, user: dict = Depends(get_current_user)):
    doctor = next((d for d in DOCTORS if d["name"] == payload.doctor_name), None)
    if not doctor:
        raise HTTPException(status_code=404, detail="Selected doctor not found.")

    booking = storage.create_appointment(
        user_email=user["email"],
        farmer_name=payload.farmer_name,
        phone=payload.phone,
        location=payload.location,
        crop_disease=payload.crop_disease,
        doctor=doctor["name"],
        appt_date=payload.appointment_date,
        time_slot=payload.time_slot,
    )
    email_sent = send_email_to_doctor(doctor["email"], booking)

    wa_number = doctor.get("whatsapp") or re.sub(r"\D", "", doctor["contact"])
    wa_text = (
        f"Appointment ID: {booking['Booking_ID']}\n"
        f"Farmer: {booking['Farmer_Name']} ({booking['Phone']})\n"
        f"Location: {booking['Location']}\n"
        f"Disease: {booking['Crop_Disease']}\n"
        f"Date: {booking['Appointment_Date']} {booking['Time_Slot']}"
    )
    whatsapp_url = f"https://wa.me/{wa_number}?text={urllib.parse.quote(wa_text)}"

    return {"booking": booking, "email_sent": email_sent, "whatsapp_url": whatsapp_url}


@app.get("/api/appointments")
def get_appointments(user: dict = Depends(get_current_user)):
    if user["role"] == "admin":
        return {"appointments": storage.list_appointments(user_email=None)}
    return {"appointments": storage.list_appointments(user_email=user["email"])}


@app.get("/api/analytics")
def get_analytics(user: dict = Depends(get_current_user)):
    scope_email = None if user["role"] == "admin" else user["email"]
    scans = storage.list_scans(user_email=scope_email)
    appointments = storage.list_appointments(user_email=scope_email)

    disease_counts: dict[str, int] = {}
    healthy_count = 0
    for s in scans:
        cls = s.get("Class_Name", "")
        disease_counts[cls] = disease_counts.get(cls, 0) + 1
        if s.get("Severity") == "healthy":
            healthy_count += 1

    # Fallback to appointment disease distribution when scan log is still empty
    if not disease_counts and appointments:
        for a in appointments:
            cls = a.get("Crop_Disease", "Unknown")
            if cls:
                disease_counts[cls] = disease_counts.get(cls, 0) + 1

    total_scans = len(scans)
    healthy_rate = round((healthy_count / total_scans) * 100.0, 1) if total_scans else 0.0

    return {
        "total_scans": total_scans,
        "healthy_rate": healthy_rate,
        "total_appointments": len(appointments),
        "total_doctors": len(DOCTORS),
        "disease_distribution": [{"name": k, "count": v} for k, v in disease_counts.items()],
        "recent_scans": scans[:10],
    }


@app.get("/api/admin/users")
def get_admin_users(_admin: dict = Depends(require_admin)):
    return {"users": storage.list_users_public()}
