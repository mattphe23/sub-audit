import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/requireAuth';

export const subscriptionsRouter = Router();

const createSchema = z.object({
  name: z.string().min(1),
  vendor: z.string().min(1),
  amount: z.number().positive(),
  currency: z.string().default('USD'),
  billingCycle: z.enum(['monthly', 'quarterly', 'annual', 'weekly', 'one-time']),
  category: z.string().optional(),
  nextBillingDate: z.string().datetime().optional(),
  notes: z.string().optional(),
});

// GET /api/subscriptions
subscriptionsRouter.get('/', async (req: AuthRequest, res, next) => {
  try {
    const subs = await prisma.subscription.findMany({
      where: { userId: req.userId, deletedAt: null },
      orderBy: { nextBillingDate: 'asc' },
    });
    res.json(subs);
  } catch (err) {
    next(err);
  }
});

// POST /api/subscriptions
subscriptionsRouter.post('/', async (req: AuthRequest, res, next) => {
  try {
    const data = createSchema.parse(req.body);
    const sub = await prisma.subscription.create({
      data: {
        ...data,
        nextBillingDate: data.nextBillingDate ? new Date(data.nextBillingDate) : null,
        userId: req.userId!,
      },
    });
    res.status(201).json(sub);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/subscriptions/:id
subscriptionsRouter.patch('/:id', async (req: AuthRequest, res, next) => {
  try {
    const sub = await prisma.subscription.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!sub) return res.status(404).json({ error: 'Not found' });

    const updated = await prisma.subscription.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/subscriptions/:id (soft delete)
subscriptionsRouter.delete('/:id', async (req: AuthRequest, res, next) => {
  try {
    const sub = await prisma.subscription.findFirst({
      where: { id: req.params.id, userId: req.userId },
    });
    if (!sub) return res.status(404).json({ error: 'Not found' });

    await prisma.subscription.update({
      where: { id: req.params.id },
      data: { deletedAt: new Date() },
    });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});
