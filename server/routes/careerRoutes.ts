import { Router } from 'express';
import { db } from '../database/jsonStore.ts';

const router = Router();

router.get('/', (_req, res) => {
  const careers = db.getCareers();
  res.json({ careers });
});

router.get('/:id', (req, res) => {
  const careers = db.getCareers();
  const career = careers.find((c) => c.id === req.params.id);
  if (!career) {
    res.status(404).json({ error: 'Career role not found.' });
    return;
  }
  res.json({ career });
});

export default router;
