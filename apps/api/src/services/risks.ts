import { WeatherData } from './weather';
import { AirQualityData } from './airquality';

export interface Risk {
  type: string;
  score: number;
  probability: number;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  ageGroupsAffected: string[];
  recommendation: string;
}

function severityFromScore(score: number): Risk['severity'] {
  if (score >= 80) return 'critical';
  if (score >= 60) return 'high';
  if (score >= 35) return 'moderate';
  return 'low';
}

function heatRisk(weather: WeatherData): Risk {
  const t = weather.temperature;
  const h = weather.humidity;
  // Simplified heat index — combines temp and humidity
  const heatIndex = t + (h / 100) * 5;
  const score = Math.min(100, Math.max(0, Math.round((heatIndex - 20) * 3)));

  return {
    type: 'heat',
    score,
    probability: score / 100,
    severity: severityFromScore(score),
    ageGroupsAffected: score > 50 ? ['infant', 'children', 'elderly'] : ['infant', 'elderly'],
    recommendation:
      score > 60
        ? 'Avoid outdoor activities 11am-4pm. Ensure children drink water every 15 min.'
        : 'Stay hydrated and dress in light clothing.',
  };
}

function aqiRisk(aq: AirQualityData): Risk {
  const score = Math.min(100, Math.round((aq.aqi / 300) * 100));
  return {
    type: 'aqi',
    score,
    probability: score / 100,
    severity: severityFromScore(score),
    ageGroupsAffected: ['infant', 'children', 'elderly'],
    recommendation:
      aq.aqi > 150
        ? 'Air quality unhealthy. Wear N95 masks and limit outdoor exposure.'
        : aq.aqi > 100
        ? 'Sensitive groups should limit prolonged outdoor activity.'
        : 'Air quality is acceptable.',
  };
}

function dengueRisk(weather: WeatherData): Risk {
  // Dengue thrives in 25-30°C with high humidity
  const tempFactor = weather.temperature >= 25 && weather.temperature <= 32 ? 1 : 0.3;
  const humidityFactor = weather.humidity > 60 ? 1 : 0.5;
  const score = Math.round(tempFactor * humidityFactor * 80);

  return {
    type: 'dengue',
    score,
    probability: score / 100,
    severity: severityFromScore(score),
    ageGroupsAffected: ['children', 'adults'],
    recommendation:
      score > 50
        ? 'High mosquito breeding conditions. Empty stagnant water, use repellents.'
        : 'Maintain regular mosquito prevention measures.',
  };
}

function dehydrationRisk(weather: WeatherData): Risk {
  const score = Math.min(100, Math.round((weather.temperature - 15) * 2.5));
  return {
    type: 'dehydration',
    score: Math.max(0, score),
    probability: Math.max(0, score) / 100,
    severity: severityFromScore(Math.max(0, score)),
    ageGroupsAffected: ['infant', 'children', 'elderly'],
    recommendation:
      score > 60
        ? 'Children 4-8 need 7+ cups of water daily in this heat.'
        : 'Maintain regular hydration habits.',
  };
}

function coldRisk(weather: WeatherData): Risk {
  const score = weather.temperature < 10 ? Math.min(100, Math.round((10 - weather.temperature) * 8)) : 0;
  return {
    type: 'cold',
    score,
    probability: score / 100,
    severity: severityFromScore(score),
    ageGroupsAffected: score > 0 ? ['infant', 'elderly'] : [],
    recommendation:
      score > 50
        ? 'Layer clothing, cover extremities. Watch infants for hypothermia.'
        : 'No cold-related risk currently.',
  };
}

export function calculateRisks(weather: WeatherData, airQuality: AirQualityData): Risk[] {
  return [
    heatRisk(weather),
    aqiRisk(airQuality),
    dengueRisk(weather),
    dehydrationRisk(weather),
    coldRisk(weather),
  ].filter((r) => r.score > 0);
}
