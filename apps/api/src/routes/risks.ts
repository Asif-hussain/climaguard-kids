import { Router, Response } from 'express';
import { prisma } from '../db';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { fetchWeather } from '../services/weather';
import { fetchAirQuality } from '../services/airquality';
import { calculateRisks } from '../services/risks';

const router = Router();

router.use(authMiddleware);

router.get('/location/:id', async (req: AuthRequest, res: Response) => {
  try {
    const location = await prisma.location.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!location) return res.status(404).json({ error: 'Location not found' });

    const [weather, airQuality] = await Promise.all([
      fetchWeather(location.latitude, location.longitude),
      fetchAirQuality(location.latitude, location.longitude),
    ]);

    if (!weather || !airQuality) {
      return res.status(503).json({ error: 'Unable to fetch external data' });
    }

    // Persist reading for trend tracking
    await prisma.climateReading.create({
      data: {
        locationId: location.id,
        temperature: weather.temperature,
        humidity: weather.humidity,
        windSpeed: weather.windSpeed,
        aqi: airQuality.aqi,
        pm25: airQuality.pm25,
        weather: weather.weather,
      },
    });

    const risks = calculateRisks(weather, airQuality);

    res.json({
      location,
      weather,
      airQuality,
      risks,
    });
  } catch (err) {
    console.error('Risk fetch error:', err);
    res.status(500).json({ error: 'Failed to calculate risks' });
  }
});

router.get('/location/:id/history', async (req: AuthRequest, res: Response) => {
  const location = await prisma.location.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!location) return res.status(404).json({ error: 'Location not found' });

  const readings = await prisma.climateReading.findMany({
    where: { locationId: location.id },
    orderBy: { fetchedAt: 'desc' },
    take: 50,
  });

  res.json(readings);
});

export default router;
