export interface User {
  name: string;
  email: string;
  role: 'user' | 'admin';
}

export interface DiseaseInfo {
  display_name: string;
  crop: string;
  severity: 'healthy' | 'moderate' | 'high';
  cause: string;
  treatment: string;
  prevention: string;
}

export interface PredictionItem {
  class_name: string;
  display_name: string;
  confidence: number;
  severity: 'healthy' | 'moderate' | 'high';
}

export interface PredictResponse {
  class_name: string;
  confidence: number;
  info: DiseaseInfo;
  top_predictions: PredictionItem[];
}

export interface Doctor {
  id: number;
  name: string;
  degree: string;
  specialization: string;
  experience: string;
  hospital: string;
  location: string;
  contact: string;
  whatsapp?: string;
  email: string;
  consultation_fee: string;
  available: string;
}

export interface Appointment {
  Booking_ID: string;
  User_Email: string;
  Created_At: string;
  Farmer_Name: string;
  Phone: string;
  Location: string;
  Crop_Disease: string;
  Doctor: string;
  Appointment_Date: string;
  Time_Slot: string;
  Status: string;
}

export interface AnalyticsResponse {
  total_scans: number;
  healthy_rate: number;
  total_appointments: number;
  total_doctors: number;
  disease_distribution: { name: string; count: number }[];
  recent_scans: {
    Scan_ID: string;
    Created_At: string;
    Crop: string;
    Class_Name: string;
    Severity: string;
    Confidence: string;
  }[];
}

export interface PublicUser {
  name: string;
  email: string;
  phone: string;
  joined: string;
}

async function request<T>(path: string, options: RequestInit = {}, token?: string | null): Promise<T> {
  const headers = new Headers(options.headers);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  login: (email: string, password: string, role: 'user' | 'admin') =>
    request<{ token: string; user: User }>('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, role }),
    }),

  signup: (payload: { name: string; email: string; phone: string; password: string }) =>
    request<{ token: string; user: User }>('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),

  googleLogin: (credential: string) =>
    request<{ token: string; user: User }>('/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential }),
    }),

  predictLeaf: (file: File, token: string) => {
    const form = new FormData();
    form.append('file', file);
    return request<PredictResponse>('/api/predict', { method: 'POST', body: form }, token);
  },

  getDoctors: () => request<{ doctors: Doctor[] }>('/api/doctors'),

  bookAppointment: (
    payload: {
      doctor_name: string;
      farmer_name: string;
      phone: string;
      location: string;
      crop_disease: string;
      appointment_date: string;
      time_slot: string;
    },
    token: string,
  ) =>
    request<{ booking: Appointment; email_sent: boolean; whatsapp_url: string }>(
      '/api/appointments',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      token,
    ),

  getAppointments: (token: string) => request<{ appointments: Appointment[] }>('/api/appointments', {}, token),

  getAnalytics: (token: string) => request<AnalyticsResponse>('/api/analytics', {}, token),

  getAdminUsers: (token: string) => request<{ users: PublicUser[] }>('/api/admin/users', {}, token),
};
