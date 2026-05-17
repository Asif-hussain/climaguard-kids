export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  preferences?: UserPreferences;
}

export interface UserPreferences {
  language: string;
  notifications: boolean;
  theme: 'light' | 'dark';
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

export interface RiskPrediction {
  id: string;
  type: string;
  score: number;
  probability: number;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  ageGroupsAffected: string[];
  recommendation?: string;
}

export interface Alert {
  id: string;
  userId: string;
  locationId: string;
  title: string;
  message: string;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  status: 'active' | 'resolved' | 'archived';
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ClimateReading {
  id: string;
  locationId: string;
  temperature: number;
  humidity: number;
  airQuality: number;
  windSpeed: number;
  precipitation: number;
  timestamp: string;
}

export interface WeatherForecast {
  id: string;
  locationId: string;
  date: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  precipitation: number;
  condition: string;
}

export interface School {
  id: string;
  name: string;
  city: string;
  latitude: number;
  longitude: number;
  status: 'open' | 'closed' | 'partial';
  reason?: string;
  affectedClasses?: string[];
  timestamp: string;
}

export interface HealthData {
  id: string;
  userId: string;
  type: string;
  value: number;
  unit: string;
  timestamp: string;
}

export interface Guidance {
  id: string;
  ageGroup: string;
  riskType: string;
  title: string;
  description: string;
  recommendations: string[];
  priority: 'low' | 'medium' | 'high';
}

export interface AIInteraction {
  id: string;
  userId: string;
  message: string;
  response: string;
  timestamp: string;
}
