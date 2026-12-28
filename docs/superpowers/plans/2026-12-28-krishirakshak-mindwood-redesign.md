# KrishiRakshak Mindwood Redesign & Backend Hardening Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix all backend bugs and security vulnerabilities in KrishiRakshak and build a Mindwood-inspired (`mindora-hero`) React + TypeScript + Tailwind + shadcn (`@react-bits`) frontend backed by a FastAPI inference & consultation API.

**Architecture:** Split the monolith into a hardened **FastAPI** backend (`backend/`) serving `plant_model.h5` inference, `bcrypt` auth, CSV-safe persistence, and one-shot SMTP/WhatsApp booking notifications, paired with a **Vite + React + TypeScript + Tailwind** frontend (`frontend/`) styled with Mindwood's "forest quiet" palette (`#EEF0E4` sage-cream, `#28311F` ink, `#2C3A22` moss CTA, `#A9D18E` botanical green) and `Brygada 1918` + `Poppins` typography.

**Tech Stack:** Python 3.10/3.11, FastAPI, TensorFlow 2.12, `bcrypt`, PyJWT, React 18, TypeScript, Tailwind CSS, `shadcn/ui`, `@react-bits` (`-TS-TW`), Lucide icons, Recharts.

## Global Constraints
- **Design tokens (`Mindwood` + `gemini-frontend-design`):** Page `#EEF0E4`, ink `#28311F`, primary button `#2C3A22`, botanical accent `#A9D18E`; max 2 font families (`Brygada 1918` display + `Poppins` UI/body with `font-variant-numeric: tabular-nums`); max 3 body font sizes.
- **No AI slop (`unslop`):** No purple-to-blue gradients, no glowing chrome, no emoji as UI icons (use Lucide icons), no placeholder/invented testimonials.
- **Motion (`emil-design-eng`):** Tokenized `--ease-out` curves, 120ms card stagger, 1px button lift, and full `@media (prefers-reduced-motion: reduce)` + `@media (hover: hover)` gating.
- **Security:** Zero hardcoded secrets in repo; `bcrypt` password hashing; CSV formula-injection sanitization (`=`, `+`, `-`, `@` prefix escaping); per-user appointment isolation; upload size & `Image.MAX_IMAGE_PIXELS` guards.

## Review Focus
1. **Model label alignment:** `CLASS_NAMES` must match `cnn_train.py` ASCII sort order (`Potato___Late_blight` before `Potato___healthy`, `Tomato___Late_blight` and `Tomato___Leaf_Mold` before `Tomato___healthy`).
2. **Duplicate email prevention:** Booking endpoint sends doctor email exactly once per `POST /api/appointments` call, never on UI re-render.
3. **Cross-user PII isolation:** `GET /api/appointments` for regular users strictly filters by authenticated `user_email`; admin sees all; `GET /api/admin/users` never returns password hashes.
4. **Corrupted/malicious uploads:** Non-image files, oversized files (>10 MB), or decompression bombs return HTTP 400/413 cleanly without crashing the worker.
5. **Accessibility & reduced motion:** All interactive elements have visible focus rings, `>= 4.5:1` contrast, keyboard navigation, and zero motion when `prefers-reduced-motion: reduce` is set.

---

### Task 1: Backend Security Hardening & Configuration (`backend/config.py`, `backend/security.py`)
**Files:**
- Create: `backend/config.py`, `backend/security.py`, `.env.example`
- Modify: `.gitignore`
- Test: `backend/tests/test_security.py`

- [ ] Move `SENDER_EMAIL`, `SENDER_APP_PASSWORD`, `ADMIN_EMAIL`, `ADMIN_PASS_HASH`, and `JWT_SECRET` to environment variables via `.env` (gitignored) + `.env.example`.
- [ ] Implement `hash_password` / `verify_password` using `bcrypt`, JWT token issue/verify helpers, in-memory login rate limiter (e.g., 5 attempts / 60s per email), and `sanitize_csv_cell(value)` to neutralize leading `=`, `+`, `-`, `@`, `\t`, `\r`.
- [ ] Write and run unit tests for `bcrypt` verification, CSV injection escaping, and rate limiting.

### Task 2: Model Inference & Disease Remedy Service (`backend/model_service.py`)
**Files:**
- Create: `backend/model_service.py`
- Test: `backend/tests/test_model_service.py`

- [ ] Define `CLASS_NAMES` in exact ASCII-sorted order matching `cnn_train.py`:
  `['Potato___Early_blight', 'Potato___Late_blight', 'Potato___healthy', 'Tomato___Bacterial_spot', 'Tomato___Early_blight', 'Tomato___Late_blight', 'Tomato___Leaf_Mold', 'Tomato___healthy']`.
- [ ] Add structured `DISEASE_INFO` dictionary (display name, crop, severity, cause, organic/chemical treatment steps) for all 8 classes.
- [ ] Implement `predict_leaf(file_bytes)` with MIME/magic check, 10 MB size cap, `Image.MAX_IMAGE_PIXELS` guard, `128x128` RGB resize + `/255.0` normalization, returning top prediction + all class probabilities.
- [ ] Write and run unit tests for class ordering, top-k probabilities, and oversized/invalid file rejection.

### Task 3: FastAPI Auth, Appointments & Admin Endpoints (`backend/main.py`, `backend/storage.py`)
**Files:**
- Create: `backend/main.py`, `backend/storage.py`
- Modify: `doctors.py` (shared doctor catalog), `requirements.txt`
- Test: `backend/tests/test_api.py`

- [ ] Fix `appointments.csv` schema (`Booking_ID,User_Email,Created_At,Farmer_Name,Phone,Location,Crop_Disease,Doctor,Appointment_Date,Time_Slot,Status`) and migrate existing rows safely.
- [ ] Implement endpoints:
  - `POST /api/auth/signup` (validates name, email, phone, password; `bcrypt` hash)
  - `POST /api/auth/login` (user & admin login with rate limiting + JWT)
  - `POST /api/predict` (authenticated leaf scan + analytics logging)
  - `GET /api/doctors` (serves enriched `doctors.py` list)
  - `POST /api/appointments` (creates booking, sends email **once** with proper SMTP error logging, returns `wa.me` link)
  - `GET /api/appointments` (strictly filtered to `current_user.email` for farmers; all for admin)
  - `GET /api/analytics` (scan counts, disease distribution, healthy vs. infected ratio)
  - `GET /api/admin/users` (omits `password` hash column)
- [ ] Remove hardcoded secrets from `app.py` / `app_backup.py` and add API integration tests.

### Task 4: Scaffold React + TypeScript + Tailwind + shadcn (`@react-bits`) Frontend (`frontend/`)
**Files:**
- Create: `frontend/` (Vite + React + TS + Tailwind + `components.json` with `@react-bits` registry)
- Configure: `Brygada 1918` & `Poppins` fonts, Mindwood CSS tokens (`--bg: #EEF0E4`, `--ink: #28311F`, `--accent: #2C3A22`, `--botanical: #A9D18E`, `--ease-out`), `tabular-nums`, and `prefers-reduced-motion` utilities.
- Install `@react-bits` `-TS-TW` components via `shadcn` MCP (`BlurText-TS-TW`, `CountUp-TS-TW`) and core `shadcn/ui` primitives (`button`, `card`, `badge`, `dialog`, `input`, `select`, `table`).

### Task 5: Mindwood-Inspired Analytics & Diagnostic UI (`frontend/src/`)
**Files:**
- Create: `frontend/src/pages/Overview.tsx`, `frontend/src/pages/DetectDisease.tsx`, `frontend/src/pages/DoctorsBooking.tsx`, `frontend/src/pages/Appointments.tsx`, `frontend/src/pages/AdminConsole.tsx`, `frontend/src/pages/Auth.tsx`
- Create: `frontend/src/components/Navbar.tsx`, `frontend/src/components/GlassMetricCard.tsx`, `frontend/src/components/ScanDropzone.tsx`

- [ ] **Landing / Overview (`Mindwood` aesthetic):** Compact single-line navbar (custom SVG sun/leaf mark + `"KrishiRakshak"` + nav links + `"Scan Leaf ↗"` moss pill), centered `Brygada 1918` headline with `BlurText`, and **3 frosted-glass botanical analytics cards** along the bottom:
  1. *Weekly Scan Health* (7-day thin percentage bars + range note)
  2. *Active Disease Biomarker* (`tabular-nums` confidence chip + severity badge)
  3. *Crop Recovery Trend* (translucent area chart + `CountUp` KPIs)
- [ ] **Leaf Diagnostic Studio:** Drag-and-drop leaf upload, top-3 probability breakdown, and treatment/remedy cards.
- [ ] **Doctors & Booking:** Specialist cards from `/api/doctors`, slot picker, one-click booking + WhatsApp link.
- [ ] **Admin Console & My Appointments:** Clean, quiet-chrome tables (no password hashes), disease distribution chart, and model tester.
- [ ] Apply `emil-design-eng` motion (120ms card stagger, 1px button lift, arrow nudge, reduced-motion static fallback).

### Task 6: Verification & `web-design-guidelines` Audit
- [ ] Run backend `pytest` suite and verify all endpoints pass.
- [ ] Run `npm run build` / TypeScript check on `frontend/`.
- [ ] Review UI files against `web-design-guidelines` (`references/command.md`) and `unslop` checklist, fixing any contrast, focus, or semantic issues.
- [ ] Verify rendered app in browser (desktop `1440x960` and mobile).
