import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { AuthRequest } from '../middleware/requireAuth';

export const analyticsRouter = Router();

// GET /api/analytics/summary
analyticsRouter.get('/summary', async (req: AuthRequest, res, next) => {
  try {
    const subs = await prisma.subscription.findMany({
      where: { userId: req.userId, deletedAt: null },
    });

    const monthlyTotal = subs.reduce((sum, s) => {
      const monthly =
        s.billingCycle === 'monthly' ? s.amount :
        s.billingCycle === 'annual'  ? s.amount / 12 :
        s.billingCycle === 'quarterly' ? s.amount / 3 :
        s.billingCycle === 'weekly' ? s.amount * 4.33 : 0;
      return sum + monthly;
    }, 0);

    const byCategory = subs.reduce<Record<string, number>>((acc, s) => {
      const cat = s.category || 'Uncategorized';
      acc[cat] = (acc[cat] || 0) + s.amount;
      return acc;
    }, {});

    res.json({
      totalSubscriptions: subs.length,
      monthlyTotal: Math.round(monthlyTotal * 100) / 100,
      annualTotal: Math.round(monthlyTotal * 12 * 100) / 100,
      byCategory,
    });
  } catch (err) {
    next(err);
  }
});
