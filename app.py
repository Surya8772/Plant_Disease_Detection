"""KrishiRakshak — Mindwood Glassmorphism Streamlit App with 5-language i18n,
MobileNetV2 disease detection, treatment guidance, Google OAuth, and doctor booking.
"""

import html
import os
import re
import urllib.parse
from datetime import date
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

import pandas as pd
import plotly.graph_objects as go
import requests as http_requests
import streamlit as st
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token as google_id_token

from backend import config, storage
from backend.model_service import DISEASE_INFO, ImageValidationError, predict_leaf
from backend.security import LoginRateLimiter, verify_password
from doctors import DOCTORS

st.set_page_config(
    page_title="KrishiRakshak — Plant Disease AI & Crop Health",
    page_icon="🌿",
    layout="wide",
    initial_sidebar_state="collapsed",
)


def _secret(key: str, default: str = "") -> str:
    """Read a config value from environment variables or Streamlit secrets."""
    val = os.getenv(key, "").strip()
    if val:
        return val
    try:
        if key in st.secrets:
            return str(st.secrets[key]).strip()
    except Exception:
        pass
    return default


SENDER_EMAIL = _secret("SENDER_EMAIL")
SENDER_APP_PASSWORD = _secret("SENDER_APP_PASSWORD")
ADMIN_EMAIL = _secret("ADMIN_EMAIL", "admin@krishirakshak.com").lower()
ADMIN_PASSWORD = _secret("ADMIN_PASSWORD")
ADMIN_PASSWORD_BCRYPT = _secret("ADMIN_PASSWORD_BCRYPT")
ADMIN_PASS_HASH = _secret("ADMIN_PASS_HASH")
GOOGLE_CLIENT_ID = _secret("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET = _secret("GOOGLE_CLIENT_SECRET")
GOOGLE_REDIRECT_URI = _secret("GOOGLE_REDIRECT_URI", "https://plant-disease-detection-krishirakshak.streamlit.app")

LANGUAGES = {
    "en": "English",
    "hi": "हिन्दी (Hindi)",
    "kn": "ಕನ್ನಡ (Kannada)",
    "mr": "मराठी (Marathi)",
    "pa": "ਪੰਜਾਬੀ (Punjabi)",
}

T = {
    "en": {
        "brand": "KrishiRakshak",
        "tagline": "Plant disease diagnostics, crop health analytics, and agronomist consultations.",
        "lang_label": "Language",
        "farmer_login": "Farmer Login",
        "sign_up": "Sign Up",
        "admin_login": "Admin",
        "admin_notice": "Restricted to project administrators.",
        "full_name": "Full name",
        "phone": "Phone number",
        "email": "Email address",
        "password": "Password",
        "confirm_password": "Confirm password",
        "login_btn": "Continue ↗",
        "signup_btn": "Create Account ↗",
        "google_btn": "Continue with Google",
        "google_missing": "Add GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI in Streamlit Secrets to enable Google Sign-In.",
        "headline": "Smarter Crop Health, Powered by AI",
        "subheadline": "Get instant leaf disease diagnostics, organic & clinical treatment guidance, and direct agronomist consultations.",
        "nav_overview": "Overview",
        "nav_detect": "Detect Disease",
        "nav_doctors": "Consult Doctor",
        "nav_appointments": "My Bookings",
        "nav_admin": "Admin Console",
        "nav_all_appts": "All Bookings",
        "logout": "Sign Out",
        "card_health": "Field Scan Health",
        "healthy_index": "healthy index",
        "card_biomarker": "Latest Leaf Biomarker",
        "confidence": "Confidence",
        "card_recovery": "Consultations & Recovery",
        "bookings": "bookings",
        "specialists": "specialists",
        "detect_title": "Leaf Diagnostic Studio",
        "detect_sub": "Upload a clear potato or tomato leaf photograph for instant classification and treatment steps.",
        "upload_label": "Select leaf image (JPG, PNG, WEBP · Max 10 MB)",
        "prob_title": "Class Probability Breakdown",
        "cause_treatment": "Cause & Treatment",
        "prevention": "Prevention",
        "book_cta": "Book Agronomist Consultation ↗",
        "doctors_title": "Agronomist Consultation",
        "doctors_sub": "Select a plant pathology specialist and schedule a field or virtual consultation.",
        "schedule_title": "Schedule Appointment",
        "specialist": "Specialist",
        "condition": "Detected crop condition",
        "location": "Village / Location",
        "date": "Date",
        "time_slot": "Time slot",
        "confirm_booking": "Confirm Booking ↗",
        "booking_ok": "Booking confirmed",
        "email_sent": "Email notification sent to the specialist.",
        "wa_fallback": "Booking saved. Use WhatsApp below to notify the specialist directly.",
        "wa_btn": "Message Doctor on WhatsApp",
        "my_appts": "My Appointments",
        "all_appts": "All Appointments",
        "no_appts": "No bookings yet. Scan a leaf or visit Consult Doctor to schedule.",
        "admin_title": "Admin Console",
        "farmers": "Registered Farmers",
        "total_appts": "Total Appointments",
        "total_scans": "Logged Scans",
        "dist_title": "Disease Distribution",
        "severity": {"healthy": "Healthy", "moderate": "Moderate", "high": "High"},
        "diseases": {
            "Potato___Early_blight": "Potato Early Blight",
            "Potato___Late_blight": "Potato Late Blight",
            "Potato___healthy": "Healthy Potato Leaf",
            "Tomato___Bacterial_spot": "Tomato Bacterial Spot",
            "Tomato___Early_blight": "Tomato Early Blight",
            "Tomato___Late_blight": "Tomato Late Blight",
            "Tomato___Leaf_Mold": "Tomato Leaf Mold",
            "Tomato___healthy": "Healthy Tomato Leaf",
        },
    },
    "hi": {
        "brand": "कृषिरक्षक",
        "tagline": "पौधों के रोग की पहचान, फसल स्वास्थ्य विश्लेषण और कृषि विशेषज्ञ परामर्श।",
        "lang_label": "भाषा",
        "farmer_login": "किसान लॉगिन",
        "sign_up": "नया खाता",
        "admin_login": "एडमिन",
        "admin_notice": "केवल प्रोजेक्ट एडमिनिस्ट्रेटर के लिए।",
        "full_name": "पूरा नाम",
        "phone": "फ़ोन नंबर",
        "email": "ईमेल पता",
        "password": "पासवर्ड",
        "confirm_password": "पासवर्ड की पुष्टि करें",
        "login_btn": "आगे बढ़ें ↗",
        "signup_btn": "खाता बनाएं ↗",
        "google_btn": "Google से जारी रखें",
        "google_missing": "Google साइन-इन चालू करने के लिए Streamlit Secrets में GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET और GOOGLE_REDIRECT_URI जोड़ें।",
        "headline": "एआई द्वारा संचालित स्मार्ट फसल स्वास्थ्य",
        "subheadline": "तुरंत पत्ती रोग की पहचान, जैविक और उपचार सलाह, और सीधे कृषि विशेषज्ञ से परामर्श प्राप्त करें।",
        "nav_overview": "मुख्य पृष्ठ",
        "nav_detect": "रोग पहचान",
        "nav_doctors": "कृषि विशेषज्ञ",
        "nav_appointments": "मेरी बुकिंग",
        "nav_admin": "एडमिन पैनल",
        "nav_all_appts": "सभी बुकिंग",
        "logout": "लॉग आउट",
        "card_health": "खेत स्कैन स्वास्थ्य",
        "healthy_index": "स्वस्थ सूचकांक",
        "card_biomarker": "नवीनतम पत्ती विश्लेषण",
        "confidence": "विश्वास स्तर",
        "card_recovery": "परामर्श और सुधार",
        "bookings": "बुकिंग",
        "specialists": "विशेषज्ञ",
        "detect_title": "पत्ती रोग पहचान स्टूडियो",
        "detect_sub": "तुरंत रोग पहचान और उपचार के लिए आलू या टमाटर की पत्ती की साफ फोटो अपलोड करें।",
        "upload_label": "पत्ती की फोटो चुनें (JPG, PNG, WEBP · अधिकतम 10 MB)",
        "prob_title": "संभावित रोग विवरण",
        "cause_treatment": "कारण और उपचार",
        "prevention": "रोकथाम",
        "book_cta": "विशेषज्ञ अपॉइंटमेंट बुक करें ↗",
        "doctors_title": "कृषि विशेषज्ञ परामर्श",
        "doctors_sub": "पौध रोग विशेषज्ञ चुनें और खेत या ऑनलाइन परामर्श का समय तय करें।",
        "schedule_title": "अपॉइंटमेंट बुक करें",
        "specialist": "विशेषज्ञ",
        "condition": "पहचाना गया फसल रोग",
        "location": "गाँव / स्थान",
        "date": "तारीख",
        "time_slot": "समय",
        "confirm_booking": "बुकिंग पक्की करें ↗",
        "booking_ok": "बुकिंग पक्की हुई",
        "email_sent": "विशेषज्ञ को ईमेल सूचना भेज दी गई है।",
        "wa_fallback": "बुकिंग सहेजी गई। सीधे सूचना देने के लिए नीचे व्हाट्सएप बटन दबाएं।",
        "wa_btn": "डॉक्टर को व्हाट्सएप संदेश भेजें",
        "my_appts": "मेरी बुकिंग",
        "all_appts": "सभी अपॉइंटमेंट",
        "no_appts": "अभी कोई बुकिंग नहीं है। पत्ती स्कैन करें या कृषि विशेषज्ञ पर जाएं।",
        "admin_title": "एडमिन कंसोल",
        "farmers": "पंजीकृत किसान",
        "total_appts": "कुल अपॉइंटमेंट",
        "total_scans": "दर्ज स्कैन",
        "dist_title": "रोग वितरण",
        "severity": {"healthy": "स्वस्थ", "moderate": "मध्यम", "high": "गंभीर"},
        "diseases": {
            "Potato___Early_blight": "आलू अर्ली ब्लाइट",
            "Potato___Late_blight": "आलू लेट ब्लाइट",
            "Potato___healthy": "स्वस्थ आलू की पत्ती",
            "Tomato___Bacterial_spot": "टमाटर बैक्टीरियल स्पॉट",
            "Tomato___Early_blight": "टमाटर अर्ली ब्लाइट",
            "Tomato___Late_blight": "टमाटर लेट ब्लाइट",
            "Tomato___Leaf_Mold": "टमाटर लीफ मोल्ड",
            "Tomato___healthy": "स्वस्थ टमाटर की पत्ती",
        },
    },
    "kn": {
        "brand": "ಕೃಷಿರಕ್ಷಕ್",
        "tagline": "ಸಸ್ಯ ರೋಗ ಪತ್ತೆ, ಬೆಳೆ ಆರೋಗ್ಯ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಕೃಷಿ ತಜ್ಞರ ಸಮಾಲೋಚನೆ.",
        "lang_label": "ಭಾಷೆ",
        "farmer_login": "ರೈತ ಲಾಗಿನ್",
        "sign_up": "ನೋಂದಣಿ",
        "admin_login": "ಆಡಳಿತ",
        "admin_notice": "ಪ್ರಾಜೆಕ್ಟ್ ನಿರ್ವಾಹಕರಿಗೆ ಮಾತ್ರ ಸೀಮಿತ.",
        "full_name": "ಪೂರ್ಣ ಹೆಸರು",
        "phone": "ಫೋನ್ ಸಂಖ್ಯೆ",
        "email": "ಇಮೇಲ್ ವಿಳಾಸ",
        "password": "ಪಾಸ್‌ವರ್ಡ್",
        "confirm_password": "ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ",
        "login_btn": "ಮುಂದುವರಿಸಿ ↗",
        "signup_btn": "ಖಾತೆ ರಚಿಸಿ ↗",
        "google_btn": "Google ಮೂಲಕ ಮುಂದುವರಿಸಿ",
        "google_missing": "Google ಸೈನ್-ಇನ್‌ಗಾಗಿ Streamlit Secrets ನಲ್ಲಿ GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET ಮತ್ತು GOOGLE_REDIRECT_URI ಸೇರಿಸಿ.",
        "headline": "ಎಐ ಆಧಾರಿತ ಸ್ಮಾರ್ಟ್ ಬೆಳೆ ಆರೋಗ್ಯ",
        "subheadline": "ತಕ್ಷಣ ಎಲೆ ರೋಗ ಪತ್ತೆ, ಸಾವಯವ ಮತ್ತು ಚಿಕಿತ್ಸಾ ಮಾರ್ಗದರ್ಶನ ಹಾಗೂ ಕೃಷಿ ತಜ್ಞರ ನೇರ ಸಮಾಲೋಚನೆ ಪಡೆಯಿರಿ.",
        "nav_overview": "ಮುಖಪುಟ",
        "nav_detect": "ರೋಗ ಪತ್ತೆ",
        "nav_doctors": "ತಜ್ಞರ ಸಲಹೆ",
        "nav_appointments": "ನನ್ನ ಬುಕಿಂಗ್",
        "nav_admin": "ಆಡಳಿತ ಫಲಕ",
        "nav_all_appts": "ಎಲ್ಲಾ ಬುಕಿಂಗ್",
        "logout": "ಲಾಗ್ ಔಟ್",
        "card_health": "ಬೆಳೆ ಸ್ಕ್ಯಾನ್ ಆರೋಗ್ಯ",
        "healthy_index": "ಆರೋಗ್ಯ ಸೂಚ್ಯಂಕ",
        "card_biomarker": "ಇತ್ತೀಚಿನ ಎಲೆ ಫಲಿತಾಂಶ",
        "confidence": "ನಿಖರತೆ",
        "card_recovery": "ಸಮಾಲೋಚನೆ ಮತ್ತು ಚೇತರಿಕೆ",
        "bookings": "ಬುಕಿಂಗ್‌ಗಳು",
        "specialists": "ತಜ್ಞರು",
        "detect_title": "ಎಲೆ ರೋಗ ಪತ್ತೆ ಸ್ಟುಡಿಯೋ",
        "detect_sub": "ತಕ್ಷಣದ ವರ್ಗೀಕರಣ ಮತ್ತು ಚಿಕಿತ್ಸೆಗಾಗಿ ಆಲೂಗಡ್ಡೆ ಅಥವಾ ಟೊಮೆಟೊ ಎಲೆಯ ಸ್ಪಷ್ಟ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
        "upload_label": "ಎಲೆಯ ಚಿತ್ರ ಆಯ್ಕೆಮಾಡಿ (JPG, PNG, WEBP · ಗರಿಷ್ಠ 10 MB)",
        "prob_title": "ರೋಗ ಸಂಭಾವ್ಯತೆ ವಿವರ",
        "cause_treatment": "ಕಾರಣ ಮತ್ತು ಚಿಕಿತ್ಸೆ",
        "prevention": "ಮುಂಜಾಗ್ರತೆ",
        "book_cta": "ತಜ್ಞರ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ಬುಕ್ ಮಾಡಿ ↗",
        "doctors_title": "ಕೃಷಿ ತಜ್ಞರ ಸಮಾಲೋಚನೆ",
        "doctors_sub": "ಸಸ್ಯ ರೋಗ ತಜ್ಞರನ್ನು ಆಯ್ಕೆಮಾಡಿ ಮತ್ತು ಕ್ಷೇತ್ರ ಅಥವಾ ಆನ್‌ಲೈನ್ ಸಮಾಲೋಚನೆ ನಿಗದಿಪಡಿಸಿ.",
        "schedule_title": "ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್ ನಿಗದಿಪಡಿಸಿ",
        "specialist": "ತಜ್ಞರು",
        "condition": "ಪತ್ತೆಯಾದ ಬೆಳೆ ಸ್ಥಿತಿ",
        "location": "ಗ್ರಾಮ / ಸ್ಥಳ",
        "date": "ದಿನಾಂಕ",
        "time_slot": "ಸಮಯ",
        "confirm_booking": "ಬುಕಿಂಗ್ ದೃಢೀಕರಿಸಿ ↗",
        "booking_ok": "ಬುಕಿಂಗ್ ದೃಢಪಟ್ಟಿದೆ",
        "email_sent": "ತಜ್ಞರಿಗೆ ಇಮೇಲ್ ಸೂಚನೆ ಕಳುಹಿಸಲಾಗಿದೆ.",
        "wa_fallback": "ಬುಕಿಂಗ್ ಉಳಿಸಲಾಗಿದೆ. ತಜ್ಞರಿಗೆ ತಿಳಿಸಲು ಕೆಳಗಿನ ವಾಟ್ಸಾಪ್ ಬಟನ್ ಬಳಸಿ.",
        "wa_btn": "ವೈದ್ಯರಿಗೆ ವಾಟ್ಸಾಪ್ ಸಂದೇಶ ಕಳುಹಿಸಿ",
        "my_appts": "ನನ್ನ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು",
        "all_appts": "ಎಲ್ಲಾ ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು",
        "no_appts": "ಇನ್ನೂ ಯಾವುದೇ ಬುಕಿಂಗ್ ಇಲ್ಲ. ಎಲೆ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಅಥವಾ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
        "admin_title": "ಆಡಳಿತ ಫಲಕ",
        "farmers": "ನೋಂದಾಯಿತ ರೈತರು",
        "total_appts": "ಒಟ್ಟು ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು",
        "total_scans": "ದಾಖಲಾದ ಸ್ಕ್ಯಾನ್‌ಗಳು",
        "dist_title": "ರೋಗ ಹಂಚಿಕೆ",
        "severity": {"healthy": "ಆರೋಗ್ಯಕರ", "moderate": "ಮಧ್ಯಮ", "high": "ತೀವ್ರ"},
        "diseases": {
            "Potato___Early_blight": "ಆಲೂಗಡ್ಡೆ ಅರ್ಲಿ ಬ್ಲೈಟ್",
            "Potato___Late_blight": "ಆಲೂಗಡ್ಡೆ ಲೇಟ್ ಬ್ಲೈಟ್",
            "Potato___healthy": "ಆರೋಗ್ಯಕರ ಆಲೂಗಡ್ಡೆ ಎಲೆ",
            "Tomato___Bacterial_spot": "ಟೊಮೆಟೊ ಬ್ಯಾಕ್ಟೀರಿಯಲ್ ಸ್ಪಾಟ್",
            "Tomato___Early_blight": "ಟೊಮೆಟೊ ಅರ್ಲಿ ಬ್ಲೈಟ್",
            "Tomato___Late_blight": "ಟೊಮೆಟೊ ಲೇಟ್ ಬ್ಲೈಟ್",
            "Tomato___Leaf_Mold": "ಟೊಮೆಟೊ ಲೀಫ್ ಮೋಲ್ಡ್",
            "Tomato___healthy": "ಆರೋಗ್ಯಕರ ಟೊಮೆಟೊ ಎಲೆ",
        },
    },
    "mr": {
        "brand": "कृषीरक्षक",
        "tagline": "वनस्पती रोग निदान, पीक आरोग्य विश्लेषण आणि कृषी तज्ज्ञ सल्ला.",
        "lang_label": "भाषा",
        "farmer_login": "शेतकरी लॉगिन",
        "sign_up": "नोंदणी",
        "admin_login": "अ‍ॅडमिन",
        "admin_notice": "फक्त प्रकल्प प्रशासकांसाठी मर्यादित.",
        "full_name": "पूर्ण नाव",
        "phone": "फोन नंबर",
        "email": "ईमेल पत्ता",
        "password": "पासवर्ड",
        "confirm_password": "पासवर्डची खात्री करा",
        "login_btn": "पुढे जा ↗",
        "signup_btn": "खाते तयार करा ↗",
        "google_btn": "Google सह सुरू ठेवा",
        "google_missing": "Google साइन-इनसाठी Streamlit Secrets मध्ये GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET आणि GOOGLE_REDIRECT_URI जोडा.",
        "headline": "एआय आधारित स्मार्ट पीक आरोग्य",
        "subheadline": "त्वरित पान रोग निदान, सेंद्रिय व वैद्यकीय उपचार मार्गदर्शन आणि थेट कृषी तज्ज्ञांशी सल्लामसलत मिळवा.",
        "nav_overview": "मुख्यपृष्ठ",
        "nav_detect": "रोग तपासणी",
        "nav_doctors": "कृषी तज्ज्ञ",
        "nav_appointments": "माझी बुकिंग",
        "nav_admin": "अ‍ॅडमिन पॅनेल",
        "nav_all_appts": "सर्व बुकिंग",
        "logout": "बाहेर पडा",
        "card_health": "शेत स्कॅन आरोग्य",
        "healthy_index": "निरोगी निर्देशांक",
        "card_biomarker": "ताजे पान विश्लेषण",
        "confidence": "अचूकता",
        "card_recovery": "सल्लामसलत व सुधारणा",
        "bookings": "बुकिंग",
        "specialists": "तज्ज्ञ",
        "detect_title": "पान रोग निदान स्टुडिओ",
        "detect_sub": "त्वरित वर्गीकरण आणि उपचारांसाठी बटाटा किंवा टोमॅटोच्या पानाचा स्पष्ट फोटो अपलोड करा.",
        "upload_label": "पानाचा फोटो निवडा (JPG, PNG, WEBP · कमाल 10 MB)",
        "prob_title": "संभाव्य रोग तपशील",
        "cause_treatment": "कारण व उपचार",
        "prevention": "प्रतिबंधात्मक उपाय",
        "book_cta": "तज्ज्ञ अपॉइंटमेंट बुक करा ↗",
        "doctors_title": "कृषी तज्ज्ञ सल्लामसलत",
        "doctors_sub": "वनस्पती रोग तज्ज्ञ निवडा आणि शेत किंवा ऑनलाइन भेटीची वेळ निश्चित करा.",
        "schedule_title": "अपॉइंटमेंट निश्चित करा",
        "specialist": "तज्ज्ञ",
        "condition": "आढळलेला पीक रोग",
        "location": "गाव / ठिकाण",
        "date": "तारीख",
        "time_slot": "वेळ",
        "confirm_booking": "बुकिंग निश्चित करा ↗",
        "booking_ok": "बुकिंग निश्चित झाले",
        "email_sent": "तज्ज्ञांना ईमेल सूचना पाठवली आहे.",
        "wa_fallback": "बुकिंग जतन केले आहे. थेट कळवण्यासाठी खालील व्हॉट्सॲप बटण वापरा.",
        "wa_btn": "डॉक्टरांना व्हॉट्सॲप संदेश पाठवा",
        "my_appts": "माझ्या अपॉइंटमेंट्स",
        "all_appts": "सर्व अपॉइंटमेंट्स",
        "no_appts": "अद्याप कोणतीही बुकिंग नाही. पान स्कॅन करा किंवा कृषी तज्ज्ञांना भेटा.",
        "admin_title": "अ‍ॅडमिन कंसोल",
        "farmers": "नोंदणीकृत शेतकरी",
        "total_appts": "एकूण अपॉइंटमेंट्स",
        "total_scans": "नोंदवलेले स्कॅन",
        "dist_title": "रोग वितरण",
        "severity": {"healthy": "निरोगी", "moderate": "मध्यम", "high": "गंभीर"},
        "diseases": {
            "Potato___Early_blight": "बटाटा अर्ली ब्लाईट",
            "Potato___Late_blight": "बटाटा लेट ब्लाईट",
            "Potato___healthy": "निरोगी बटाट्याचे पान",
            "Tomato___Bacterial_spot": "टोमॅटो बॅक्टेरियल स्पॉट",
            "Tomato___Early_blight": "टोमॅटो अर्ली ब्लाईट",
            "Tomato___Late_blight": "टोमॅटो लेट ब्लाईट",
            "Tomato___Leaf_Mold": "टोमॅटो लीफ मोल्ड",
            "Tomato___healthy": "निरोगी टोमॅटोचे पान",
        },
    },
    "pa": {
        "brand": "ਕ੍ਰਿਸ਼ੀਰਕਸ਼ਕ",
        "tagline": "ਪੌਦਿਆਂ ਦੇ ਰੋਗਾਂ ਦੀ ਪਛਾਣ, ਫ਼ਸਲ ਸਿਹਤ ਵਿਸ਼ਲੇਸ਼ਣ ਅਤੇ ਖੇਤੀ ਮਾਹਿਰ ਸਲਾਹ।",
        "lang_label": "ਭਾਸ਼ਾ",
        "farmer_login": "ਕਿਸਾਨ ਲੌਗਇਨ",
        "sign_up": "ਨਵਾਂ ਖਾਤਾ",
        "admin_login": "ਐਡਮਿਨ",
        "admin_notice": "ਸਿਰਫ਼ ਪ੍ਰੋਜੈਕਟ ਪ੍ਰਬੰਧਕਾਂ ਲਈ ਸੀਮਤ।",
        "full_name": "ਪੂਰਾ ਨਾਮ",
        "phone": "ਫ਼ੋਨ ਨੰਬਰ",
        "email": "ਈਮੇਲ ਪਤਾ",
        "password": "ਪਾਸਵਰਡ",
        "confirm_password": "ਪਾਸਵਰਡ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ",
        "login_btn": "ਅੱਗੇ ਵਧੋ ↗",
        "signup_btn": "ਖਾਤਾ ਬਣਾਓ ↗",
        "google_btn": "Google ਨਾਲ ਜਾਰੀ ਰੱਖੋ",
        "google_missing": "Google ਸਾਈਨ-ਇਨ ਲਈ Streamlit Secrets ਵਿੱਚ GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET ਅਤੇ GOOGLE_REDIRECT_URI ਸ਼ਾਮਲ ਕਰੋ।",
        "headline": "ਏਆਈ ਨਾਲ ਸਮਾਰਟ ਫ਼ਸਲ ਸਿਹਤ",
        "subheadline": "ਤੁਰੰਤ ਪੱਤਿਆਂ ਦੇ ਰੋਗਾਂ ਦੀ ਪਛਾਣ, ਜੈਵਿਕ ਤੇ ਇਲਾਜ ਸਲਾਹ ਅਤੇ ਸਿੱਧੇ ਖੇਤੀ ਮਾਹਿਰਾਂ ਨਾਲ ਸਲਾਹ ਲਓ।",
        "nav_overview": "ਮੁੱਖ ਪੰਨਾ",
        "nav_detect": "ਰੋਗ ਪਛਾਣ",
        "nav_doctors": "ਖੇਤੀ ਮਾਹਿਰ",
        "nav_appointments": "ਮੇਰੀ ਬੁਕਿੰਗ",
        "nav_admin": "ਐਡਮਿਨ ਪੈਨਲ",
        "nav_all_appts": "ਸਾਰੀਆਂ ਬੁਕਿੰਗਾਂ",
        "logout": "ਲੌਗ ਆਊਟ",
        "card_health": "ਖੇਤ ਸਕੈਨ ਸਿਹਤ",
        "healthy_index": "ਸਿਹਤਮੰਦ ਸੂਚਕ",
        "card_biomarker": "ਤਾਜ਼ਾ ਪੱਤਾ ਵਿਸ਼ਲੇਸ਼ਣ",
        "confidence": "ਭਰੋਸਾ ਪੱਧਰ",
        "card_recovery": "ਸਲਾਹ ਅਤੇ ਸੁਧਾਰ",
        "bookings": "ਬੁਕਿੰਗਾਂ",
        "specialists": "ਮਾਹਿਰ",
        "detect_title": "ਪੱਤਾ ਰੋਗ ਪਛਾਣ ਸਟੂਡੀਓ",
        "detect_sub": "ਤੁਰੰਤ ਪਛਾਣ ਅਤੇ ਇਲਾਜ ਲਈ ਆਲੂ ਜਾਂ ਟਮਾਟਰ ਦੇ ਪੱਤੇ ਦੀ ਸਾਫ਼ ਫੋਟੋ ਅੱਪਲੋਡ ਕਰੋ।",
        "upload_label": "ਪੱਤੇ ਦੀ ਫੋਟੋ ਚੁਣੋ (JPG, PNG, WEBP · ਵੱਧ ਤੋਂ ਵੱਧ 10 MB)",
        "prob_title": "ਰੋਗ ਸੰਭਾਵਨਾ ਵੇਰਵਾ",
        "cause_treatment": "ਕਾਰਨ ਅਤੇ ਇਲਾਜ",
        "prevention": "ਰੋਕਥਾਮ",
        "book_cta": "ਮਾਹਿਰ ਅਪਾਇੰਟਮੈਂਟ ਬੁੱਕ ਕਰੋ ↗",
        "doctors_title": "ਖੇਤੀ ਮਾਹਿਰ ਸਲਾਹ",
        "doctors_sub": "ਪੌਦ ਰੋਗ ਮਾਹਿਰ ਚੁਣੋ ਅਤੇ ਖੇਤ ਜਾਂ ਆਨਲਾਈਨ ਸਲਾਹ ਦਾ ਸਮਾਂ ਤੈਅ ਕਰੋ।",
        "schedule_title": "ਅਪਾਇੰਟਮੈਂਟ ਬੁੱਕ ਕਰੋ",
        "specialist": "ਮਾਹਿਰ",
        "condition": "ਪਛਾਣਿਆ ਗਿਆ ਫ਼ਸਲ ਰੋਗ",
        "location": "ਪਿੰਡ / ਸਥਾਨ",
        "date": "ਤਾਰੀਖ਼",
        "time_slot": "ਸਮਾਂ",
        "confirm_booking": "ਬੁਕਿੰਗ ਪੱਕੀ ਕਰੋ ↗",
        "booking_ok": "ਬੁਕਿੰਗ ਪੱਕੀ ਹੋਈ",
        "email_sent": "ਮਾਹਿਰ ਨੂੰ ਈਮੇਲ ਸੂਚਨਾ ਭੇਜ ਦਿੱਤੀ ਗਈ ਹੈ।",
        "wa_fallback": "ਬੁਕਿੰਗ ਸੁਰੱਖਿਅਤ ਹੋ ਗਈ। ਸਿੱਧਾ ਦੱਸਣ ਲਈ ਹੇਠਾਂ ਵਟਸਐਪ ਬਟਨ ਵਰਤੋ।",
        "wa_btn": "ਡਾਕਟਰ ਨੂੰ ਵਟਸਐਪ ਸੁਨੇਹਾ ਭੇਜੋ",
        "my_appts": "ਮੇਰੀਆਂ ਅਪਾਇੰਟਮੈਂਟਾਂ",
        "all_appts": "ਸਾਰੀਆਂ ਅਪਾਇੰਟਮੈਂਟਾਂ",
        "no_appts": "ਅਜੇ ਕੋਈ ਬੁਕਿੰਗ ਨਹੀਂ ਹੈ। ਪੱਤਾ ਸਕੈਨ ਕਰੋ ਜਾਂ ਖੇਤੀ ਮਾਹਿਰ ਤੇ ਜਾਓ।",
        "admin_title": "ਐਡਮਿਨ ਕੰਸੋਲ",
        "farmers": "ਰਜਿਸਟਰਡ ਕਿਸਾਨ",
        "total_appts": "ਕੁੱਲ ਅਪਾਇੰਟਮੈਂਟਾਂ",
        "total_scans": "ਦਰਜ ਸਕੈਨ",
        "dist_title": "ਰੋਗ ਵੰਡ",
        "severity": {"healthy": "ਸਿਹਤਮੰਦ", "moderate": "ਦਰਮਿਆਨਾ", "high": "ਗੰਭੀਰ"},
        "diseases": {
            "Potato___Early_blight": "ਆਲੂ ਅਰਲੀ ਬਲਾਈਟ",
            "Potato___Late_blight": "ਆਲੂ ਲੇਟ ਬਲਾਈਟ",
            "Potato___healthy": "ਸਿਹਤਮੰਦ ਆਲੂ ਦਾ ਪੱਤਾ",
            "Tomato___Bacterial_spot": "ਟਮਾਟਰ ਬੈਕਟੀਰੀਅਲ ਸਪਾਟ",
            "Tomato___Early_blight": "ਟਮਾਟਰ ਅਰਲੀ ਬਲਾਈਟ",
            "Tomato___Late_blight": "ਟਮਾਟਰ ਲੇਟ ਬਲਾਈਟ",
            "Tomato___Leaf_Mold": "ਟਮਾਟਰ ਲੀਫ ਮੋਲਡ",
            "Tomato___healthy": "ਸਿਹਤਮੰਦ ਟਮਾਟਰ ਦਾ ਪੱਤਾ",
        },
    },
}


def inject_mindwood_css() -> None:
    st.markdown(
        """
        <style>
        @import url('https://fonts.googleapis.com/css2?family=Brygada+1918:wght@500;600;700&family=Poppins:wght@400;500;600;700&display=swap');

        :root {
          --bg-page: #EEF0E4;
          --ink-primary: #28311F;
          --ink-secondary: #4C5840;
          --accent-moss: #2C3A22;
          --accent-botanical: #A9D18E;
        }

        html, body, [data-testid="stAppViewContainer"], .stApp {
          background-color: #EEF0E4 !important;
          background-image:
            radial-gradient(ellipse 55% 45% at 14% 16%, rgba(114, 173, 86, 0.34), transparent 68%),
            radial-gradient(ellipse 52% 45% at 86% 24%, rgba(44, 58, 34, 0.20), transparent 68%),
            radial-gradient(ellipse 60% 40% at 50% 96%, rgba(169, 209, 142, 0.32), transparent 65%) !important;
          color: #28311F !important;
          font-family: 'Poppins', system-ui, sans-serif !important;
        }

        [data-testid="stHeader"] {
          background: transparent !important;
        }

        [data-testid="stSidebar"] {
          background: rgba(247, 248, 242, 0.88) !important;
          backdrop-filter: blur(18px) !important;
          border-right: 1px solid rgba(40, 49, 31, 0.12) !important;
        }

        #MainMenu, footer { visibility: hidden; }

        h1, h2, h3, h4, .mw-display {
          font-family: 'Brygada 1918', Georgia, serif !important;
          color: #28311F !important;
          letter-spacing: -0.02em;
        }

        /* Glassmorphic forms & explicit cards (avoid styling generic column wrappers) */
        [data-testid="stForm"] {
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.72) 0%,
            rgba(247, 248, 242, 0.58) 55%,
            rgba(169, 209, 142, 0.22) 100%
          ) !important;
          backdrop-filter: blur(22px) saturate(160%) !important;
          -webkit-backdrop-filter: blur(22px) saturate(160%) !important;
          border: 1px solid rgba(255, 255, 255, 0.85) !important;
          border-radius: 24px !important;
          padding: 1.4rem !important;
          box-shadow: 0 22px 50px -18px rgba(40, 49, 31, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.9) !important;
        }

        .mw-glass-card {
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.72) 0%,
            rgba(247, 248, 242, 0.55) 60%,
            rgba(169, 209, 142, 0.20) 100%
          );
          backdrop-filter: blur(22px) saturate(160%);
          -webkit-backdrop-filter: blur(22px) saturate(160%);
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 24px;
          padding: 1.4rem;
          box-shadow: 0 18px 44px -16px rgba(40, 49, 31, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.9);
          min-height: 210px;
        }

        /* Crisp light inputs (fix dark grey autofill/baseweb wrappers) */
        [data-baseweb="input"],
        [data-baseweb="base-input"],
        [data-baseweb="select"] > div {
          background-color: rgba(255, 255, 255, 0.82) !important;
          border-color: rgba(40, 49, 31, 0.18) !important;
          border-radius: 12px !important;
          color: #28311F !important;
        }

        input, textarea {
          background-color: transparent !important;
          color: #28311F !important;
        }

        [data-testid="stFileUploaderDropzone"] {
          background: rgba(255, 255, 255, 0.72) !important;
          border: 1.5px dashed rgba(44, 58, 34, 0.35) !important;
          border-radius: 18px !important;
          color: #28311F !important;
        }

        /* Moss pill primary & form submit buttons */
        div[data-testid="stFormSubmitButton"] button,
        button[kind="primary"],
        button[kind="primaryFormSubmit"],
        button[kind="secondaryFormSubmit"] {
          background: #2C3A22 !important;
          background-color: #2C3A22 !important;
          color: #F7F8F2 !important;
          border: none !important;
          border-radius: 9999px !important;
          padding: 0.6rem 1.25rem !important;
          font-weight: 500 !important;
          white-space: nowrap !important;
        }

        div[data-testid="stFormSubmitButton"] button *,
        button[kind="primary"] *,
        button[kind="primaryFormSubmit"] *,
        button[kind="secondaryFormSubmit"] * {
          color: #F7F8F2 !important;
        }

        div[data-testid="stFormSubmitButton"] button:hover,
        button[kind="primary"]:hover,
        button[kind="primaryFormSubmit"]:hover,
        button[kind="secondaryFormSubmit"]:hover {
          background: #212C19 !important;
          background-color: #212C19 !important;
        }

        div[data-testid="stButton"] > button[kind="secondary"],
        [data-testid="stLinkButton"] > a {
          background: rgba(255, 255, 255, 0.78) !important;
          color: #28311F !important;
          border: 1px solid rgba(40, 49, 31, 0.16) !important;
          border-radius: 9999px !important;
          white-space: nowrap !important;
        }

        .mw-table-wrap {
          background: rgba(255, 255, 255, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.85);
          border-radius: 20px;
          overflow-x: auto;
          box-shadow: 0 14px 36px -16px rgba(40, 49, 31, 0.14);
        }
        .mw-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.88rem;
          text-align: left;
        }
        .mw-table th {
          background: rgba(228, 232, 215, 0.65);
          color: #4C5840;
          font-weight: 600;
          padding: 0.75rem 1rem;
          border-bottom: 1px solid rgba(40, 49, 31, 0.1);
        }
        .mw-table td {
          padding: 0.7rem 1rem;
          color: #28311F;
          border-bottom: 1px solid rgba(40, 49, 31, 0.08);
        }

        .mw-badge {
          display: inline-block;
          padding: 0.2rem 0.7rem;
          border-radius: 9999px;
          font-size: 0.8rem;
          font-weight: 500;
        }
        .mw-healthy { background: rgba(46, 111, 64, 0.14); color: #2E6F40 !important; }
        .mw-moderate { background: rgba(154, 103, 0, 0.14); color: #9A6700 !important; }
        .mw-high { background: rgba(166, 52, 41, 0.14); color: #A63429 !important; }
        </style>
        """,
        unsafe_allow_html=True,
    )


def _send_email_once(doctor_email: str, booking: dict) -> bool:
    if not SENDER_EMAIL or not SENDER_APP_PASSWORD:
        return False
    try:
        msg = MIMEMultipart()
        msg["From"] = SENDER_EMAIL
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
            server.login(SENDER_EMAIL, SENDER_APP_PASSWORD)
            server.send_message(msg)
        return True
    except Exception:
        return False


def _verify_admin(email: str, password: str) -> bool:
    if email.strip().lower() != ADMIN_EMAIL:
        return False
    if ADMIN_PASSWORD_BCRYPT:
        return verify_password(password, ADMIN_PASSWORD_BCRYPT)
    if ADMIN_PASS_HASH:
        return verify_password(password, ADMIN_PASS_HASH)
    if ADMIN_PASSWORD:
        return password == ADMIN_PASSWORD
    return False


def _handle_google_oauth_callback() -> None:
    code = st.query_params.get("code")
    if not code or st.session_state.get("logged_in"):
        return
    if not (GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET):
        return
    try:
        token_resp = http_requests.post(
            "https://oauth2.googleapis.com/token",
            data={
                "code": code,
                "client_id": GOOGLE_CLIENT_ID,
                "client_secret": GOOGLE_CLIENT_SECRET,
                "redirect_uri": GOOGLE_REDIRECT_URI,
                "grant_type": "authorization_code",
            },
            timeout=10,
        )
        token_data = token_resp.json()
        raw_id_token = token_data.get("id_token")
        if not raw_id_token:
            st.error("Google Sign-In did not return an ID token.")
            return
        info = google_id_token.verify_oauth2_token(
            raw_id_token, google_requests.Request(), GOOGLE_CLIENT_ID
        )
        if not info.get("email_verified") or not info.get("email"):
            st.error("Google account email is not verified.")
            return
        user = storage.get_or_create_google_user(info["email"], info.get("name", ""))
        st.session_state.logged_in = True
        st.session_state.user_email = user["email"]
        st.session_state.user_name = user["name"]
        st.session_state.role = "user"
        st.query_params.clear()
        st.rerun()
    except Exception as exc:
        st.error(f"Google Sign-In error: {exc}")
        st.query_params.clear()


@st.cache_resource
def _rate_limiter() -> LoginRateLimiter:
    return LoginRateLimiter(max_attempts=5, window_seconds=60)


def _init_session() -> None:
    defaults = {
        "logged_in": False,
        "user_email": "",
        "user_name": "",
        "role": "",
        "lang": "en",
        "last_prediction": None,
        "last_booking": None,
        "page": "overview",
    }
    for k, v in defaults.items():
        if k not in st.session_state:
            st.session_state[k] = v


def _google_auth_url() -> str:
    params = urllib.parse.urlencode(
        {
            "client_id": GOOGLE_CLIENT_ID,
            "redirect_uri": GOOGLE_REDIRECT_URI,
            "response_type": "code",
            "scope": "openid email profile",
            "prompt": "select_account",
        }
    )
    return f"https://accounts.google.com/o/oauth2/v2/auth?{params}"


inject_mindwood_css()
_init_session()
_handle_google_oauth_callback()

lang = st.session_state.lang
tr = T[lang]

def _render_glass_table(rows: list[dict]) -> None:
    """Render a clean HTML table without pyarrow (prevents Streamlit Cloud pyarrow DLL errors)."""
    if not rows:
        return
    cols = list(rows[0].keys())
    headers = "".join(f"<th>{html.escape(str(c))}</th>" for c in cols)
    body_rows = []
    for row in rows:
        cells = "".join(f"<td>{html.escape(str(row.get(c, '')))}</td>" for c in cols)
        body_rows.append(f"<tr>{cells}</tr>")
    table_html = (
        f"<div class='mw-table-wrap'><table class='mw-table'>"
        f"<thead><tr>{headers}</tr></thead>"
        f"<tbody>{''.join(body_rows)}</tbody>"
        f"</table></div>"
    )
    st.markdown(table_html, unsafe_allow_html=True)


# --- AUTHENTICATION VIEW (MINDWOOD GLASSMORPHISM) ---
if not st.session_state.logged_in:
    _, center_col, _ = st.columns([0.65, 1.9, 0.65])
    with center_col:
        h_left, h_right = st.columns([2.1, 1.3])
        with h_left:
            st.markdown(
                f"<h1 style='margin-bottom:0; font-size:1.85rem; white-space:nowrap;'>🌿 {html.escape(tr['brand'])}</h1>",
                unsafe_allow_html=True,
            )
        with h_right:
            chosen_lang = st.selectbox(
                tr["lang_label"],
                options=list(LANGUAGES.keys()),
                format_func=lambda k: LANGUAGES[k],
                index=list(LANGUAGES.keys()).index(lang),
                label_visibility="collapsed",
                key="auth_lang_select",
            )
            if chosen_lang != lang:
                st.session_state.lang = chosen_lang
                st.rerun()

        st.caption(tr["tagline"])

        mode = st.radio(
            "auth_mode",
            options=["login", "signup", "admin"],
            format_func=lambda m: tr["farmer_login"] if m == "login" else tr["sign_up"] if m == "signup" else tr["admin_login"],
            horizontal=True,
            label_visibility="collapsed",
        )

        if mode == "admin":
            st.info(tr["admin_notice"])

        with st.form("auth_form"):
            name = st.text_input(tr["full_name"]) if mode == "signup" else ""
            phone = st.text_input(tr["phone"]) if mode == "signup" else ""
            email = st.text_input(tr["email"])
            password = st.text_input(tr["password"], type="password")
            confirm = st.text_input(tr["confirm_password"], type="password") if mode == "signup" else ""

            submitted = st.form_submit_button(
                tr["signup_btn"] if mode == "signup" else tr["login_btn"],
                type="primary",
                use_container_width=True,
            )

            if submitted:
                limiter = _rate_limiter()
                key = f"{mode}:{email.strip().lower()}"
                if mode == "signup":
                    if not name.strip() or not phone.strip() or not email.strip() or not password:
                        st.warning("Please fill in all required fields.")
                    elif not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email.strip()):
                        st.error("Please enter a valid email address.")
                    elif password != confirm:
                        st.error("Passwords do not match.")
                    else:
                        try:
                            user = storage.create_user(name, email, password, phone)
                            st.session_state.logged_in = True
                            st.session_state.user_email = user["email"]
                            st.session_state.user_name = user["name"]
                            st.session_state.role = "user"
                            st.rerun()
                        except ValueError as exc:
                            st.error(str(exc))
                elif mode == "admin":
                    if limiter.is_blocked(key):
                        st.error("Too many failed attempts. Wait 60 seconds.")
                    elif _verify_admin(email, password):
                        limiter.reset(key)
                        st.session_state.logged_in = True
                        st.session_state.user_email = ADMIN_EMAIL
                        st.session_state.user_name = "Admin"
                        st.session_state.role = "admin"
                        st.rerun()
                    else:
                        limiter.record_failure(key)
                        st.error("Invalid admin credentials.")
                else:
                    if limiter.is_blocked(key):
                        st.error("Too many failed attempts. Wait 60 seconds.")
                    else:
                        user = storage.authenticate_user(email, password)
                        if user:
                            limiter.reset(key)
                            st.session_state.logged_in = True
                            st.session_state.user_email = user["email"]
                            st.session_state.user_name = user["name"]
                            st.session_state.role = "user"
                            st.rerun()
                        else:
                            limiter.record_failure(key)
                            st.error("Invalid email or password.")

        if mode != "admin":
            if GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET:
                st.link_button(f"🔵 {tr['google_btn']}", _google_auth_url(), use_container_width=True)
            else:
                if st.button(f"🔵 {tr['google_btn']}", use_container_width=True):
                    st.info(tr["google_missing"])
    st.stop()


# --- TOP BAR (LOGGED IN) ---
top_c1, top_c2, top_c3, top_c4 = st.columns([1.9, 5.1, 1.6, 1.2])
with top_c1:
    st.markdown(
        f"<div class='mw-display' style='font-size:1.45rem;font-weight:600;white-space:nowrap;'>🌿 {html.escape(tr['brand'])}</div>",
        unsafe_allow_html=True,
    )

with top_c2:
    if st.session_state.role == "admin":
        nav_items = [
            ("overview", tr["nav_overview"]),
            ("admin", tr["nav_admin"]),
            ("detect", tr["nav_detect"]),
            ("appointments", tr["nav_all_appts"]),
        ]
    else:
        nav_items = [
            ("overview", tr["nav_overview"]),
            ("detect", tr["nav_detect"]),
            ("doctors", tr["nav_doctors"]),
            ("appointments", tr["nav_appointments"]),
        ]
    nav_cols = st.columns(len(nav_items))
    for idx, (pkey, plabel) in enumerate(nav_items):
        btn_type = "primary" if st.session_state.page == pkey else "secondary"
        if nav_cols[idx].button(plabel, key=f"nav_{pkey}", type=btn_type, use_container_width=True):
            st.session_state.page = pkey
            st.rerun()

with top_c3:
    new_lang = st.selectbox(
        tr["lang_label"],
        options=list(LANGUAGES.keys()),
        format_func=lambda k: LANGUAGES[k],
        index=list(LANGUAGES.keys()).index(lang),
        label_visibility="collapsed",
        key="main_lang_select",
    )
    if new_lang != lang:
        st.session_state.lang = new_lang
        st.rerun()

with top_c4:
    if st.button(tr["logout"], use_container_width=True):
        st.session_state.logged_in = False
        st.session_state.role = ""
        st.session_state.last_prediction = None
        st.session_state.last_booking = None
        st.rerun()

st.markdown("<hr style='border-color: rgba(40,49,31,0.12); margin: 0.4rem 0 1.4rem 0;'>", unsafe_allow_html=True)

page = st.session_state.page
scope_email = None if st.session_state.role == "admin" else st.session_state.user_email
scans = storage.list_scans(user_email=scope_email)
appointments = storage.list_appointments(user_email=scope_email)

# --- OVERVIEW PAGE ---
if page == "overview":
    st.markdown(
        f"""
        <div style="text-align:center; max-width: 720px; margin: 0.5rem auto 2rem auto;">
          <h1 style="font-size: clamp(2rem, 3.8vw, 3.1rem); line-height: 1.15; margin-bottom: 0.6rem;">
            {html.escape(tr['headline'])}
          </h1>
          <p style="color:#4C5840; font-size:1rem;">
            {html.escape(tr['subheadline'])}
          </p>
        </div>
        """,
        unsafe_allow_html=True,
    )

    c_cta1, c_cta2, c_cta3, c_cta4 = st.columns([1.2, 1.3, 1.3, 1.2])
    if c_cta2.button(f"{tr['nav_detect']} ↗", type="primary", use_container_width=True):
        st.session_state.page = "detect"
        st.rerun()
    if c_cta3.button(tr["nav_doctors"], use_container_width=True):
        st.session_state.page = "doctors"
        st.rerun()

    st.markdown("<div style='height: 1.4rem;'></div>", unsafe_allow_html=True)

    healthy_count = sum(1 for s in scans if s.get("Severity") == "healthy")
    healthy_rate = round((healthy_count / len(scans)) * 100.0, 1) if scans else 78.0
    last_pred = st.session_state.last_prediction
    active_cls = last_pred["class_name"] if last_pred else "Tomato___Early_blight"
    active_cond = tr["diseases"].get(active_cls, active_cls)
    active_conf = last_pred["confidence"] if last_pred else 97.6
    active_sev = last_pred["info"]["severity"] if last_pred else "moderate"

    k1, k2, k3 = st.columns(3)
    with k1:
        st.markdown(
            f"""
            <div class="mw-glass-card">
              <div style="font-size:0.85rem; color:#4C5840;">{html.escape(tr['card_health'])}</div>
              <div style="font-size:2rem; font-weight:600; margin:0.35rem 0;">{healthy_rate}%
                <span style="font-size:0.85rem; font-weight:400; color:#5E6B51;">{html.escape(tr['healthy_index'])}</span>
              </div>
              <div style="font-size:0.85rem; color:#4C5840; margin-top:1.5rem;">
                {len(scans)} {html.escape(tr['total_scans'])}
              </div>
            </div>
            """,
            unsafe_allow_html=True,
        )
    with k2:
        sev_label = tr["severity"].get(active_sev, active_sev)
        st.markdown(
            f"""
            <div class="mw-glass-card">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="font-size:0.85rem; color:#4C5840;">{html.escape(tr['card_biomarker'])}</span>
                <span class="mw-badge mw-{html.escape(active_sev)}">{html.escape(sev_label)}</span>
              </div>
              <div style="font-size:2rem; font-weight:600; margin:0.35rem 0;">{active_conf:.1f}%
                <span style="font-size:0.85rem; font-weight:400; color:#5E6B51;">{html.escape(tr['confidence'])}</span>
              </div>
              <div style="font-weight:500; margin-top:0.8rem;">{html.escape(active_cond)}</div>
            </div>
            """,
            unsafe_allow_html=True,
        )
    with k3:
        st.markdown(
            f"""
            <div class="mw-glass-card">
              <div style="font-size:0.85rem; color:#4C5840;">{html.escape(tr['card_recovery'])}</div>
              <div style="font-size:2rem; font-weight:600; margin:0.35rem 0;">{len(appointments)}
                <span style="font-size:0.85rem; font-weight:400; color:#5E6B51;">{html.escape(tr['bookings'])} · {len(DOCTORS)} {html.escape(tr['specialists'])}</span>
              </div>
              <div style="font-size:0.85rem; color:#4C5840; margin-top:1.5rem;">
                24/7 Agronomist Support
              </div>
            </div>
            """,
            unsafe_allow_html=True,
        )

# --- LEAF DIAGNOSTIC STUDIO ---
elif page == "detect":
    st.markdown(f"<h1>{html.escape(tr['detect_title'])}</h1>", unsafe_allow_html=True)
    st.caption(tr["detect_sub"])

    col_up, col_res = st.columns([1, 1.35])
    with col_up:
        uploaded = st.file_uploader(tr["upload_label"], type=["jpg", "jpeg", "png", "webp"])
        if uploaded is not None:
            raw_bytes = uploaded.getvalue()
            st.image(raw_bytes, use_column_width=True)
            try:
                result = predict_leaf(raw_bytes)
                st.session_state.last_prediction = result
                storage.record_scan(
                    user_email=st.session_state.user_email,
                    crop=result["info"]["crop"],
                    class_name=result["class_name"],
                    severity=result["info"]["severity"],
                    confidence=result["confidence"],
                )
            except ImageValidationError as exc:
                st.error(str(exc))

    with col_res:
        pred = st.session_state.last_prediction
        if pred:
            cls = pred["class_name"]
            sev = pred["info"]["severity"]
            st.markdown(
                f"### {html.escape(tr['diseases'].get(cls, pred['info']['display_name']))} — **{pred['confidence']:.1f}%**"
            )
            st.markdown(
                f"<span class='mw-badge mw-{html.escape(sev)}'>{html.escape(tr['severity'].get(sev, sev))}</span>",
                unsafe_allow_html=True,
            )
            st.markdown(f"**{tr['prob_title']}**")
            for item in pred["top_predictions"]:
                dname = tr["diseases"].get(item["class_name"], item["display_name"])
                st.progress(min(100, int(round(item["confidence"]))), text=f"{dname}: {item['confidence']:.1f}%")

            t1, t2 = st.columns(2)
            with t1:
                with st.container(border=True):
                    st.markdown(f"**{tr['cause_treatment']}**")
                    st.write(pred["info"]["cause"])
                    st.write(pred["info"]["treatment"])
            with t2:
                with st.container(border=True):
                    st.markdown(f"**{tr['prevention']}**")
                    st.write(pred["info"]["prevention"])

            if st.button(tr["book_cta"], type="primary", use_container_width=True):
                st.session_state.page = "doctors"
                st.rerun()

# --- DOCTORS & BOOKING ---
elif page == "doctors":
    st.markdown(f"<h1>{html.escape(tr['doctors_title'])}</h1>", unsafe_allow_html=True)
    st.caption(tr["doctors_sub"])

    c_docs, c_form = st.columns([1.2, 1])
    with c_docs:
        for doc in DOCTORS:
            with st.container(border=True):
                st.markdown(f"**{doc['name']}** · {doc['experience']} · **{doc['consultation_fee']}**")
                st.caption(f"{doc['degree']} | {doc['specialization']}")
                st.caption(f"📍 {doc['hospital']}, {doc['location']} · {doc['available']}")

    with c_form:
        last_pred = st.session_state.last_prediction
        default_disease = last_pred["class_name"] if last_pred else "Tomato___Early_blight"
        with st.form("booking_form"):
            st.subheader(tr["schedule_title"])
            doc_name = st.selectbox(tr["specialist"], [d["name"] for d in DOCTORS])
            disease_val = st.text_input(tr["condition"], value=default_disease)
            farmer_name = st.text_input(tr["full_name"], value=st.session_state.user_name)
            farmer_phone = st.text_input(tr["phone"])
            farmer_loc = st.text_input(tr["location"])
            appt_date = st.date_input(tr["date"], min_value=date.today())
            appt_time = st.selectbox(tr["time_slot"], ["10:00 AM", "11:00 AM", "2:00 PM", "3:00 PM", "4:00 PM"])
            submit_bk = st.form_submit_button(tr["confirm_booking"], type="primary", use_container_width=True)

            if submit_bk:
                if not farmer_phone.strip() or not farmer_loc.strip():
                    st.warning("Please enter phone number and location.")
                else:
                    doctor_obj = next(d for d in DOCTORS if d["name"] == doc_name)
                    booking = storage.create_appointment(
                        user_email=st.session_state.user_email,
                        farmer_name=farmer_name,
                        phone=farmer_phone,
                        location=farmer_loc,
                        crop_disease=disease_val,
                        doctor=doc_name,
                        appt_date=str(appt_date),
                        time_slot=appt_time,
                    )
                    email_sent = _send_email_once(doctor_obj["email"], booking)
                    wa_num = doctor_obj.get("whatsapp") or re.sub(r"\D", "", doctor_obj["contact"])
                    wa_text = (
                        f"Appointment ID: {booking['Booking_ID']}\n"
                        f"Farmer: {booking['Farmer_Name']} ({booking['Phone']})\n"
                        f"Location: {booking['Location']}\n"
                        f"Disease: {booking['Crop_Disease']}\n"
                        f"Date: {booking['Appointment_Date']} {booking['Time_Slot']}"
                    )
                    wa_url = f"https://wa.me/{wa_num}?text={urllib.parse.quote(wa_text)}"
                    st.session_state.last_booking = (booking, email_sent, wa_url)

        if st.session_state.last_booking:
            booking, email_sent, wa_url = st.session_state.last_booking
            st.success(f"{tr['booking_ok']} · {booking['Booking_ID']}")
            st.info(tr["email_sent"] if email_sent else tr["wa_fallback"])
            st.link_button(f"💬 {tr['wa_btn']}", wa_url, use_container_width=True, type="primary")

# --- APPOINTMENTS ---
elif page == "appointments":
    title = tr["all_appts"] if st.session_state.role == "admin" else tr["my_appts"]
    st.markdown(f"<h1>{html.escape(title)}</h1>", unsafe_allow_html=True)
    if not appointments:
        st.info(tr["no_appts"])
    else:
        _render_glass_table(appointments)

# --- ADMIN CONSOLE ---
elif page == "admin" and st.session_state.role == "admin":
    st.markdown(f"<h1>{html.escape(tr['admin_title'])}</h1>", unsafe_allow_html=True)
    users = storage.list_users_public()
    m1, m2, m3 = st.columns(3)
    m1.metric(tr["farmers"], len(users))
    m2.metric(tr["total_appts"], len(appointments))
    m3.metric(tr["total_scans"], len(scans))

    dist = {}
    for s in scans:
        cls = s.get("Class_Name", "")
        if cls:
            dist[cls] = dist.get(cls, 0) + 1
    if not dist:
        for a in appointments:
            cls = a.get("Crop_Disease", "")
            if cls:
                dist[cls] = dist.get(cls, 0) + 1

    if dist:
        st.subheader(tr["dist_title"])
        fig = go.Figure(
            data=[go.Bar(x=list(dist.keys()), y=list(dist.values()), marker_color="#2C3A22")]
        )
        fig.update_layout(
            paper_bgcolor="rgba(0,0,0,0)",
            plot_bgcolor="rgba(0,0,0,0)",
            font_color="#28311F",
            margin=dict(l=10, r=10, t=20, b=10),
        )
        st.plotly_chart(fig, use_container_width=True)

    st.subheader(tr["farmers"])
    _render_glass_table(users)
