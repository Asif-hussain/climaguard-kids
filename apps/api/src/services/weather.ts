import axios from 'axios';

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY || '';
const OPENWEATHER_URL = 'https://api.openweathermap.org/data/2.5';

export interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  weather: string;
  description: string;
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherData | null> {
  if (!OPENWEATHER_API_KEY || OPENWEATHER_API_KEY === 'demo') {
    return mockWeather(lat, lon);
  }

  try {
    const { data } = await axios.get(`${OPENWEATHER_URL}/weather`, {
      params: { lat, lon, appid: OPENWEATHER_API_KEY, units: 'metric' },
      timeout: 5000,
    });

    return {
      temperature: data.main.temp,
      humidity: data.main.humidity,
      windSpeed: data.wind?.speed ?? 0,
      weather: data.weather?.[0]?.main ?? 'Unknown',
      description: data.weather?.[0]?.description ?? '',
    };
  } catch (err: any) {
    console.error('OpenWeather API error:', err?.message);
    return mockWeather(lat, lon);
  }
}

function mockWeather(lat: number, lon: number): WeatherData {
  // Generate realistic mock data based on latitude
  const baseTemp = 30 - Math.abs(lat) * 0.5;
  return {
    temperature: Math.round((baseTemp + (Math.random() * 10 - 5)) * 10) / 10,
    humidity: Math.round(40 + Math.random() * 40),
    windSpeed: Math.round(Math.random() * 30 * 10) / 10,
    weather: ['Clear', 'Clouds', 'Rain', 'Haze'][Math.floor(Math.random() * 4)],
    description: 'Mock weather data (set OPENWEATHER_API_KEY for real data)',
  };
}
