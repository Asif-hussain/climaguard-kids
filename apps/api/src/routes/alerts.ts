import { Router, Response } from 'express';
import { prisma } from '../db';
import { authMiddleware, AuthRequest } from '../middleware/auth';

const router = Router();

router.use(authMiddleware);

router.get('/', async (req: AuthRequest, res: Response) => {
  const alerts = await prisma.alert.findMany({
    where: { userId: req.userId },
    orderBy: { createdAt: 'desc' },
    include: { location: { select: { name: true, city: true } } },
  });
  res.json(alerts);
});

router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const { locationId, title, message, severity, riskType } = req.body;
    if (!locationId || !title || !message || !severity || !riskType) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Verify location belongs to user
    const location = await prisma.location.findFirst({
      where: { id: locationId, userId: req.userId },
    });
    if (!location) return res.status(404).json({ error: 'Location not found' });

    const alert = await prisma.alert.create({
      data: { title, message, severity, riskType, locationId, userId: req.userId! },
    });
    res.status(201).json(alert);
  } catch (err) {
    console.error('Create alert error:', err);
    res.status(500).json({ error: 'Failed to create alert' });
  }
});

router.put('/:id/read', async (req: AuthRequest, res: Response) => {
  const alert = await prisma.alert.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!alert) return res.status(404).json({ error: 'Alert not found' });

  const updated = await prisma.alert.update({
    where: { id: req.params.id },
    data: { isRead: true },
  });
  res.json(updated);
});

router.delete('/:id', async (req: AuthRequest, res: Response) => {
  const alert = await prisma.alert.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!alert) return res.status(404).json({ error: 'Alert not found' });

  await prisma.alert.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

export default router;
