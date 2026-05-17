import axios from 'axios';

const OPENAQ_URL = process.env.OPENAQ_API_URL || 'https://api.openaq.org/v3';

export interface AirQualityData {
  aqi: number;
  pm25: number | null;
  pm10: number | null;
  source: string;
}

export async function fetchAirQuality(lat: number, lon: number): Promise<AirQualityData | null> {
  try {
    const { data } = await axios.get(`${OPENAQ_URL}/latest`, {
      params: {
        coordinates: `${lat},${lon}`,
        radius: 25000,
        limit: 5,
        parameter: ['pm25', 'pm10'],
      },
      timeout: 5000,
    });

    const measurements = data?.results?.[0]?.measurements ?? [];
    const pm25 = measurements.find((m: any) => m.parameter === 'pm25')?.value ?? null;
    const pm10 = measurements.find((m: any) => m.parameter === 'pm10')?.value ?? null;

    return {
      aqi: pm25 !== null ? pm25ToAqi(pm25) : 0,
      pm25,
      pm10,
      source: 'OpenAQ',
    };
  } catch (err: any) {
    if (err?.response?.status !== 404) {
      console.error('OpenAQ API error:', err?.message);
    }
    return mockAirQuality(lat);
  }
}

function mockAirQuality(lat: number): AirQualityData {
  const pm25 = Math.round(20 + Math.random() * 100);
  return {
    aqi: pm25ToAqi(pm25),
    pm25,
    pm10: Math.round(pm25 * 1.5),
    source: 'Mock data (OpenAQ unavailable)',
  };
}

// US EPA breakpoints for PM2.5 -> AQI
function pm25ToAqi(pm25: number): number {
  const bp = [
    { cLow: 0, cHigh: 12, aLow: 0, aHigh: 50 },
    { cLow: 12.1, cHigh: 35.4, aLow: 51, aHigh: 100 },
    { cLow: 35.5, cHigh: 55.4, aLow: 101, aHigh: 150 },
    { cLow: 55.5, cHigh: 150.4, aLow: 151, aHigh: 200 },
    { cLow: 150.5, cHigh: 250.4, aLow: 201, aHigh: 300 },
    { cLow: 250.5, cHigh: 500.4, aLow: 301, aHigh: 500 },
  ];
  for (const b of bp) {
    if (pm25 >= b.cLow && pm25 <= b.cHigh) {
      return Math.round(((b.aHigh - b.aLow) / (b.cHigh - b.cLow)) * (pm25 - b.cLow) + b.aLow);
    }
  }
  return 500;
}
