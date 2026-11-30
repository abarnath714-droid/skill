import { Router } from 'express';
import { requireAuth } from '../middleware/auth.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import { computeDashboardSummary, computeUserProgress } from '../services/progressService.ts';

const router = Router();

router.get('/', requireAuth, (req: AuthenticatedRequest, res) => {
  const progress = computeUserProgress(req.user!.id);
  res.json({ progress });
});

router.get('/dashboard', requireAuth, (req: AuthenticatedRequest, res) => {
  const dashboard = computeDashboardSummary(req.user!);
  res.json({ dashboard });
});

export default router;
