import { Router } from 'express';
import { db } from '../database/jsonStore.ts';
import { requireAuth } from '../middleware/auth.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import { performSkillGapAnalysis } from '../services/skillGapService.ts';
import type { SkillEntry, SkillLevel } from '../types.ts';

const router = Router();
const VALID_LEVELS = new Set<SkillLevel>(['Beginner', 'Intermediate', 'Advanced']);

router.post('/', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const { careerId, demoResumeId, skills, sourceType, sourceLabel } = req.body ?? {};

  if (typeof careerId !== 'string' || !careerId.trim()) {
    res.status(400).json({ error: 'Please select a target job role.' });
    return;
  }

  const careers = db.getCareers();
  const career = careers.find((c) => c.id === careerId.trim());
  if (!career) {
    res.status(404).json({ error: 'Selected career role was not found.' });
    return;
  }

  let resolvedSkills: SkillEntry[] = [];
  let resolvedSourceType: 'demo' | 'pdf' | 'profile' = 'profile';
  let resolvedSourceLabel = 'My Profile Skills';

  if (typeof demoResumeId === 'string' && demoResumeId.trim()) {
    const demos = db.getDemoResumes();
    const demo = demos.find((d) => d.id === demoResumeId.trim());
    if (!demo) {
      res.status(404).json({ error: 'Selected demo resume profile was not found.' });
      return;
    }
    resolvedSkills = demo.skills;
    resolvedSourceType = 'demo';
    resolvedSourceLabel = demo.title;
  }

  // Allow custom/edited skills array override (used for PDF extraction or customized demo skills)
  if (Array.isArray(skills) && skills.length > 0) {
    const validated: SkillEntry[] = [];
    for (const item of skills) {
      if (
        item &&
        typeof item.name === 'string' &&
        item.name.trim().length > 0 &&
        VALID_LEVELS.has(item.level)
      ) {
        validated.push({ name: item.name.trim(), level: item.level });
      }
    }
    if (validated.length > 0) {
      resolvedSkills = validated;
      if (sourceType === 'pdf' || sourceType === 'demo' || sourceType === 'profile') {
        resolvedSourceType = sourceType;
      }
      if (typeof sourceLabel === 'string' && sourceLabel.trim()) {
        resolvedSourceLabel = sourceLabel.trim().slice(0, 80);
      }
    }
  } else if (resolvedSkills.length === 0) {
    resolvedSkills = req.user!.skills;
  }

  if (resolvedSkills.length === 0) {
    res.status(400).json({
      error: 'No skills were provided for analysis. Please select a demo profile or add skills.',
    });
    return;
  }

  const result = performSkillGapAnalysis({
    userId,
    career,
    userSkills: resolvedSkills,
    sourceType: resolvedSourceType,
    sourceLabel: resolvedSourceLabel,
  });

  const analyses = db.getAnalyses();
  analyses.push(result);
  db.saveAnalyses(analyses);

  res.status(201).json({ analysis: result });
});

router.get('/history', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const analyses = db
    .getAnalyses()
    .filter((a) => a.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.json({ analyses });
});

router.get('/:id', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const analyses = db.getAnalyses();
  const analysis = analyses.find((a) => a.id === req.params.id);

  if (!analysis) {
    res.status(404).json({ error: 'Analysis result not found.' });
    return;
  }
  if (analysis.userId !== userId) {
    res.status(403).json({ error: 'You do not have access to this analysis.' });
    return;
  }

  res.json({ analysis });
});

export default router;
