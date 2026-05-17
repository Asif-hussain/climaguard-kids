import { Router, Response } from 'express';
import { prisma } from '../db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.get('/', async (req: AuthRequest, res: Response) => {
  const locations = await prisma.location.findMany({
    where: { userId: req.userId },
    orderBy: { createdAt: 'desc' },
  });
  res.json(locations);
});

router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const { name, city, country, latitude, longitude, climateZone } = req.body;
    if (!name || !city || !country || latitude == null || longitude == null) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const location = await prisma.location.create({
      data: {
        name,
        city,
        country,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        climateZone: climateZone || 'Temperate',
        userId: req.userId!,
      },
    });

    res.status(201).json(location);
  } catch (err) {
    console.error('Create location error:', err);
    res.status(500).json({ error: 'Failed to create location' });
  }
});

router.get('/:id', async (req: AuthRequest, res: Response) => {
  const location = await prisma.location.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!location) return res.status(404).json({ error: 'Location not found' });
  res.json(location);
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  const location = await prisma.location.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!location) return res.status(404).json({ error: 'Location not found' });

  await prisma.location.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

export default router;
