const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

function setToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('token', token);
}

function clearToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || `Request failed: ${res.status}`);
  }
  return data as T;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface Location {
  id: string;
  name: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  climateZone: string;
}

export interface Risk {
  type: string;
  score: number;
  probability: number;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  ageGroupsAffected: string[];
  recommendation: string;
}

export interface RiskResponse {
  location: Location;
  weather: { temperature: number; humidity: number; windSpeed: number; weather: string; description: string };
  airQuality: { aqi: number; pm25: number | null; pm10: number | null; source: string };
  risks: Risk[];
}

export interface Alert {
  id: string;
  title: string;
  message: string;
  severity: string;
  status: string;
  riskType: string;
  isRead: boolean;
  createdAt: string;
  location?: { name: string; city: string };
}

export const api = {
  // Auth
  async register(email: string, password: string, firstName: string, lastName: string) {
    const data = await request<{ user: User; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, firstName, lastName }),
    });
    setToken(data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  },

  async login(email: string, password: string) {
    const data = await request<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    return data;
  },

  logout() {
    clearToken();
  },

  getCurrentUser(): User | null {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  },

  isAuthenticated(): boolean {
    return !!getToken();
  },

  // Locations
  getLocations: () => request<Location[]>('/locations'),
  createLocation: (data: Omit<Location, 'id'>) =>
    request<Location>('/locations', { method: 'POST', body: JSON.stringify(data) }),
  getLocation: (id: string) => request<Location>(`/locations/${id}`),
  deleteLocation: (id: string) => request<{ success: boolean }>(`/locations/${id}`, { method: 'DELETE' }),

  // Risks
  getRisks: (locationId: string) => request<RiskResponse>(`/risks/location/${locationId}`),

  // Alerts
  getAlerts: () => request<Alert[]>('/alerts'),
  markAlertRead: (id: string) => request<Alert>(`/alerts/${id}/read`, { method: 'PUT' }),
  deleteAlert: (id: string) => request<{ success: boolean }>(`/alerts/${id}`, { method: 'DELETE' }),
};
