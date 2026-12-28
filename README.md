# 🌿 KrishiRakshak — Plant Disease Detection & Crop Health Analytics

An AI-powered web application to detect potato and tomato leaf diseases using Deep Learning (MobileNetV2 CNN), view crop health analytics, and connect farmers with expert agronomists in 5 languages.

🔗 **Live Demo (Streamlit):** https://plant-disease-detection-krishirakshak.streamlit.app/  
🔗 **GitHub:** https://github.com/Surya8772/Plant_Disease_Detection

![Plant Disease Detection](logo.jpeg)

---

### 🚀 Key Features

- **Instant Leaf Disease Detection:** Upload a potato or tomato leaf image (`.jpg`, `.png`, `.webp`, up to 10 MB) for MobileNetV2 inference with top-4 probability breakdown, cause, treatment, and prevention guidance.
- **8 Disease & Health Classes:** `Potato___Early_blight`, `Potato___Late_blight`, `Potato___healthy`, `Tomato___Bacterial_spot`, `Tomato___Early_blight`, `Tomato___Late_blight`, `Tomato___Leaf_Mold`, and `Tomato___healthy`.
- **Multi-Lingual Support (5 Languages):** Full UI, disease names, and severity labels in **English**, **Hindi (`हिन्दी`)**, **Kannada (`ಕನ್ನಡ`)**, **Marathi (`मराठी`)**, and **Punjabi (`ਪੰਜਾਬੀ`)**.
- **Mindwood Glassmorphism UI:** Built with React, TypeScript, Tailwind CSS, Framer Motion (`motion/react`), `@react-bits` (`BlurText`, `CountUp`), and Recharts.
- **Authentication & Google Sign-In:** `bcrypt` password hashing, JWT sessions, login rate limiting, and Google OAuth ID-token verification (`POST /api/auth/google`), plus a dedicated Admin Console.
- **Doctor Consultation & Notifications:** Specialist directory ([doctors.py](doctors.py)), appointment scheduling with per-user isolation, one-shot Gmail SMTP alerts, and WhatsApp deep-links.

---

### 🧠 Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion (`motion/react`), `@react-bits`, Recharts, Lucide Icons
- **Backend API:** FastAPI, Uvicorn, TensorFlow / Keras (`plant_model.h5`), `bcrypt`, PyJWT, `google-auth`, Pandas, Pillow
- **Legacy UI:** Streamlit ([app.py](app.py))

---

### 📂 Project Structure

```text
Plant_Disease_Detection/
├── backend/
│   ├── config.py           # Environment config (.env)
│   ├── security.py         # bcrypt, JWT, rate limiter, CSV sanitization
│   ├── model_service.py    # MobileNetV2 inference, validation, remedies
│   ├── storage.py          # Thread-safe CSV storage & schema migration
│   ├── main.py             # FastAPI endpoints
│   └── tests/              # pytest unit & integration tests
├── frontend/
│   ├── src/
│   │   ├── i18n/           # English, Hindi, Kannada, Marathi, Punjabi
│   │   ├── components/     # Navbar, LanguageSwitcher, BlurText, CountUp
│   │   ├── pages/          # Auth (Glassmorphism + Google), Overview, Detect, Doctors, Appointments, Admin
│   │   └── lib/api.ts      # Typed FastAPI client
│   └── .env.example        # VITE_GOOGLE_CLIENT_ID template
├── app.py                  # Legacy Streamlit app (for Streamlit Cloud)
├── doctors.py              # Agronomist specialist catalog
├── cnn_train.py            # MobileNetV2 transfer-learning script
├── plant_model.h5          # Trained CNN model
├── requirements.txt        # Python dependencies
└── .env.example            # Backend environment template
```

---

### 🛠️ Local Setup & Running

1. **Clone & activate Python environment**
   ```powershell
   git clone https://github.com/Surya8772/Plant_Disease_Detection.git
   cd Plant_Disease_Detection
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt
   ```

2. **Configure environment variables**
   - Copy `.env.example` to `.env` and set `ADMIN_EMAIL`, `ADMIN_PASSWORD` (or `ADMIN_PASSWORD_BCRYPT`), `JWT_SECRET`, and optionally `GOOGLE_CLIENT_ID`, `SENDER_EMAIL`, `SENDER_APP_PASSWORD`.
   - For Google Sign-In in the React app, create `frontend/.env` from `frontend/.env.example` and set `VITE_GOOGLE_CLIENT_ID`.

3. **Start the FastAPI backend (Terminal 1)**
   ```powershell
   venv\Scripts\uvicorn.exe backend.main:app --reload --port 8000
   ```

4. **Start the React frontend (Terminal 2)**
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```
   Open `http://localhost:5173`.

5. **Run tests & production build**
   ```powershell
   venv\Scripts\python.exe -m pytest backend/tests -v
   cd frontend && npm run build
   ```

---

### 🚀 Deployment

- **Streamlit Cloud (Legacy UI):** Points to `app.py` at `https://plant-disease-detection-krishirakshak.streamlit.app/`. Add `ADMIN_PASS_HASH`, `SENDER_EMAIL`, and `SENDER_APP_PASSWORD` in Streamlit Cloud **App Settings → Secrets**.
- **Full-Stack (React + FastAPI):**
  - **Backend (`backend/main.py`):** Deploy on Render, Railway, or Fly.io with start command `uvicorn backend.main:app --host 0.0.0.0 --port $PORT` and set `.env` variables (`CORS_ORIGINS`, `JWT_SECRET`, `ADMIN_PASSWORD_BCRYPT`, `GOOGLE_CLIENT_ID`, SMTP credentials).
  - **Frontend (`frontend/`):** Deploy on Vercel or Netlify (`npm run build`, output `dist/`), setting `VITE_GOOGLE_CLIENT_ID` and proxying/pointing `/api` to your backend URL.

---

Made with ❤️ for Indian Farmers — Jai Jawan, Jai Kisan!
