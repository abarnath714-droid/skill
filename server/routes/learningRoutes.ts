import { Router } from 'express';
import { db } from '../database/jsonStore.ts';
import { requireAuth } from '../middleware/auth.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import { computeUserProgress } from '../services/progressService.ts';
import { buildLearningTasksFromAnalysis } from '../services/skillGapService.ts';
import type { TaskStatus } from '../types.ts';

const router = Router();
const VALID_STATUSES = new Set<TaskStatus>(['pending', 'in_progress', 'completed']);

router.get('/', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const { analysisId, status } = req.query;

  let tasks = db
    .getLearningTasks()
    .filter((t) => t.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (typeof analysisId === 'string' && analysisId.trim()) {
    tasks = tasks.filter((t) => t.analysisId === analysisId.trim());
  }
  if (typeof status === 'string' && VALID_STATUSES.has(status as TaskStatus)) {
    tasks = tasks.filter((t) => t.status === status);
  }

  res.json({ tasks });
});

router.post('/generate', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const { analysisId } = req.body ?? {};

  const analyses = db
    .getAnalyses()
    .filter((a) => a.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const targetAnalysis =
    typeof analysisId === 'string' && analysisId.trim()
      ? analyses.find((a) => a.id === analysisId.trim())
      : analyses[0];

  if (!targetAnalysis) {
    res.status(404).json({
      error: 'No skill gap analysis found. Please run a skill analysis first.',
    });
    return;
  }

  const allTasks = db.getLearningTasks();
  const existingForAnalysis = allTasks.filter(
    (t) => t.userId === userId && t.analysisId === targetAnalysis.id
  );

  if (existingForAnalysis.length > 0) {
    res.json({
      tasks: existingForAnalysis,
      analysisId: targetAnalysis.id,
      careerTitle: targetAnalysis.careerTitle,
      message: 'Loaded existing learning plan for this analysis.',
    });
    return;
  }

  const generated = buildLearningTasksFromAnalysis(targetAnalysis);
  const updated = [...allTasks, ...generated];
  db.saveLearningTasks(updated);

  res.status(201).json({
    tasks: generated,
    analysisId: targetAnalysis.id,
    careerTitle: targetAnalysis.careerTitle,
    message:
      generated.length > 0
        ? `Generated ${generated.length} personalized learning tasks for ${targetAnalysis.careerTitle}.`
        : `No skill gaps found for ${targetAnalysis.careerTitle}. You already match all requirements.`,
  });
});

router.put('/:taskId', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const { taskId } = req.params;
  const { status } = req.body ?? {};

  if (typeof status !== 'string' || !VALID_STATUSES.has(status as TaskStatus)) {
    res.status(400).json({ error: 'Invalid status. Must be pending, in_progress, or completed.' });
    return;
  }

  const tasks = db.getLearningTasks();
  const idx = tasks.findIndex((t) => t.id === taskId);

  if (idx === -1) {
    res.status(404).json({ error: 'Learning task not found.' });
    return;
  }
  if (tasks[idx].userId !== userId) {
    res.status(403).json({ error: 'You do not have permission to update this task.' });
    return;
  }

  tasks[idx] = {
    ...tasks[idx],
    status: status as TaskStatus,
    updatedAt: new Date().toISOString(),
  };

  db.saveLearningTasks(tasks);
  const progress = computeUserProgress(userId);

  res.json({
    task: tasks[idx],
    progress,
  });
});

export default router;
