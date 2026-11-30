import { db } from '../database/jsonStore.ts';
import type { AnalysisResult, LearningTask, PublicUser } from '../types.ts';
import { recommendBestCareer } from './skillGapService.ts';

export interface ProgressSnapshot {
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  pendingTasks: number;
  completionPercentage: number;
  baselineReadinessScore: number;
  currentReadinessScore: number;
  skillImprovementPoints: number;
  totalEstimatedHours: number;
  completedHours: number;
  latestCareerTitle: string;
  skillProgressBreakdown: Array<{
    skillName: string;
    status: LearningTask['status'];
    priority: LearningTask['priority'];
    estimatedHours: number;
    currentLevel: string;
    targetLevel: string;
    readinessContribution: number;
  }>;
  progressChartSeries: Array<{
    step: string;
    readiness: number;
    completedCount: number;
  }>;
}

export function computeUserProgress(userId: string): ProgressSnapshot {
  const analyses = db
    .getAnalyses()
    .filter((a) => a.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const latestAnalysis: AnalysisResult | undefined = analyses[0];

  const allUserTasks = db.getLearningTasks().filter((t) => t.userId === userId);
  // Scope progress primarily to latest analysis tasks if present, otherwise all tasks
  const activeTasks = latestAnalysis
    ? allUserTasks.filter((t) => t.analysisId === latestAnalysis.id)
    : allUserTasks;

  const tasks = activeTasks.length > 0 ? activeTasks : allUserTasks;

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length;
  const pendingTasks = tasks.filter((t) => t.status === 'pending').length;

  const completionPercentage =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const totalEstimatedHours = tasks.reduce((sum, t) => sum + t.estimatedHours, 0);
  const completedHours = tasks
    .filter((t) => t.status === 'completed')
    .reduce((sum, t) => sum + t.estimatedHours, 0);

  const baselineReadinessScore = latestAnalysis ? latestAnalysis.jobReadinessScore : 0;
  const remainingHeadroom = Math.max(0, 100 - baselineReadinessScore);

  // Each completed task closes a proportional share of remaining readiness headroom; in-progress gives 35% partial lift
  let weightedProgress = 0;
  if (totalTasks > 0) {
    const scoreSum = tasks.reduce((acc, task) => {
      if (task.status === 'completed') return acc + 1;
      if (task.status === 'in_progress') return acc + 0.35;
      return acc;
    }, 0);
    weightedProgress = scoreSum / totalTasks;
  }

  const skillImprovementPoints = Math.round(remainingHeadroom * weightedProgress);
  const currentReadinessScore = Math.min(100, baselineReadinessScore + skillImprovementPoints);

  const perTaskContribution =
    totalTasks > 0 ? Math.max(1, Math.round(remainingHeadroom / totalTasks)) : 0;

  const skillProgressBreakdown = tasks.map((task) => ({
    skillName: task.skillName,
    status: task.status,
    priority: task.priority,
    estimatedHours: task.estimatedHours,
    currentLevel: task.currentLevel,
    targetLevel: task.targetLevel,
    readinessContribution:
      task.status === 'completed'
        ? perTaskContribution
        : task.status === 'in_progress'
          ? Math.round(perTaskContribution * 0.35)
          : 0,
  }));

  // Build trajectory chart series showing Baseline -> Milestones -> Current -> Target
  const progressChartSeries: Array<{
    step: string;
    readiness: number;
    completedCount: number;
  }> = [
    {
      step: 'Baseline',
      readiness: baselineReadinessScore,
      completedCount: 0,
    },
  ];

  const completedList = tasks
    .filter((t) => t.status === 'completed')
    .sort((a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime());

  let runningScore = baselineReadinessScore;
  completedList.forEach((t, idx) => {
    runningScore = Math.min(100, runningScore + perTaskContribution);
    progressChartSeries.push({
      step: t.skillName,
      readiness: runningScore,
      completedCount: idx + 1,
    });
  });

  if (inProgressTasks > 0) {
    progressChartSeries.push({
      step: 'In Progress',
      readiness: currentReadinessScore,
      completedCount: completedTasks,
    });
  }

  progressChartSeries.push({
    step: 'Goal (100%)',
    readiness: 100,
    completedCount: totalTasks,
  });

  return {
    totalTasks,
    completedTasks,
    inProgressTasks,
    pendingTasks,
    completionPercentage,
    baselineReadinessScore,
    currentReadinessScore,
    skillImprovementPoints,
    totalEstimatedHours,
    completedHours,
    latestCareerTitle: latestAnalysis?.careerTitle ?? 'Not analyzed yet',
    skillProgressBreakdown,
    progressChartSeries,
  };
}

export function computeDashboardSummary(user: PublicUser) {
  const careers = db.getCareers();
  const analyses = db
    .getAnalyses()
    .filter((a) => a.userId === user.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const latestAnalysis = analyses[0] ?? null;
  const progress = computeUserProgress(user.id);
  const recommended = recommendBestCareer(user.skills, careers);

  const userTasks = db
    .getLearningTasks()
    .filter((t) => t.userId === user.id)
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  // Build recent activity feed from analyses and updated learning tasks
  const activities: Array<{
    id: string;
    type: 'analysis' | 'task';
    title: string;
    detail: string;
    timestamp: string;
  }> = [];

  for (const a of analyses.slice(0, 4)) {
    activities.push({
      id: `act_${a.id}`,
      type: 'analysis',
      title: `Skill Gap Analysis: ${a.careerTitle}`,
      detail: `Readiness ${a.jobReadinessScore}% · ${a.matchedCount} matched, ${a.missingCount} missing`,
      timestamp: a.createdAt,
    });
  }

  for (const t of userTasks.filter((task) => task.status !== 'pending').slice(0, 4)) {
    activities.push({
      id: `act_${t.id}`,
      type: 'task',
      title: `${t.status === 'completed' ? 'Completed' : 'Started'} ${t.skillName} module`,
      detail: `${t.courseTitle} · ${t.estimatedHours} hrs`,
      timestamp: t.updatedAt,
    });
  }

  activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const skillDistribution = latestAnalysis
    ? [
        { name: 'Matched', value: latestAnalysis.matchedCount, fill: '#16A34A' },
        { name: 'Needs Improvement', value: latestAnalysis.needsImprovementCount, fill: '#D97706' },
        { name: 'Missing', value: latestAnalysis.missingCount, fill: '#DC2626' },
      ]
    : [];

  return {
    user,
    overallReadinessScore:
      latestAnalysis ? progress.currentReadinessScore : recommended?.readinessScore ?? 0,
    baselineReadinessScore: latestAnalysis?.jobReadinessScore ?? 0,
    totalIdentifiedSkills: user.skills.length,
    matchedSkillsCount: latestAnalysis?.matchedCount ?? 0,
    needsImprovementCount: latestAnalysis?.needsImprovementCount ?? 0,
    missingSkillsCount: latestAnalysis?.missingCount ?? 0,
    completedLearningTasks: progress.completedTasks,
    totalLearningTasks: progress.totalTasks,
    latestAnalysis,
    totalAnalysesCount: analyses.length,
    recommendedCareer: recommended
      ? {
          id: recommended.career.id,
          title: recommended.career.title,
          category: recommended.career.category,
          readinessScore: recommended.readinessScore,
          matchPercentage: recommended.matchPercentage,
          description: recommended.career.description,
        }
      : null,
    skillDistribution,
    recentActivity: activities.slice(0, 6),
  };
}
