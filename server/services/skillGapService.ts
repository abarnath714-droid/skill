import crypto from 'crypto';
import { getLearningResourceForSkill } from '../data/learningCatalog.ts';
import type {
  AnalysisResult,
  CareerRole,
  GapSeverity,
  LearningTask,
  SkillComparisonItem,
  SkillEntry,
  SkillGapStatus,
  SkillLevel,
  SkillPriority,
} from '../types.ts';

export const SKILL_LEVEL_SCORE: Record<SkillLevel, number> = {
  Beginner: 1,
  Intermediate: 2,
  Advanced: 3,
};

const SKILL_ALIASES: Record<string, string> = {
  js: 'JavaScript',
  javascript: 'JavaScript',
  ecmascript: 'JavaScript',
  ts: 'TypeScript',
  typescript: 'TypeScript',
  reactjs: 'React',
  'react.js': 'React',
  react: 'React',
  nodejs: 'Node.js',
  'node.js': 'Node.js',
  node: 'Node.js',
  html5: 'HTML',
  html: 'HTML',
  css3: 'CSS',
  css: 'CSS',
  tailwind: 'CSS',
  postgresql: 'SQL',
  postgres: 'SQL',
  mysql: 'SQL',
  sqlite: 'SQL',
  sql: 'SQL',
  py: 'Python',
  python: 'Python',
  ml: 'Machine Learning',
  'machine learning': 'Machine Learning',
  dl: 'Deep Learning',
  'deep learning': 'Deep Learning',
  powerbi: 'Power BI',
  'power bi': 'Power BI',
  'ms excel': 'Excel',
  excel: 'Excel',
  dsa: 'Data Structures & Algorithms',
  'data structures': 'Data Structures & Algorithms',
  'data structures & algorithms': 'Data Structures & Algorithms',
  'rest api': 'REST APIs',
  'rest apis': 'REST APIs',
  apis: 'REST APIs',
  'ui design': 'UI Design',
  'ux research': 'UX Research',
  wireframing: 'Wireframing & Prototyping',
  prototyping: 'Wireframing & Prototyping',
  'wireframing & prototyping': 'Wireframing & Prototyping',
  'responsive design': 'Responsive Design',
  'data visualization': 'Data Visualization',
  'linear algebra': 'Linear Algebra',
  'system design': 'System Design',
  'authentication & security': 'Authentication & Security',
  security: 'Authentication & Security',
  auth: 'Authentication & Security',
  git: 'Git',
  github: 'Git',
  java: 'Java',
  docker: 'Docker',
  figma: 'Figma',
  statistics: 'Statistics',
  stats: 'Statistics',
  communication: 'Communication',
};

export function normalizeSkillName(name: string): string {
  const cleaned = name.trim();
  const alias = SKILL_ALIASES[cleaned.toLowerCase()];
  return alias ?? cleaned;
}

export function performSkillGapAnalysis(params: {
  userId: string;
  career: CareerRole;
  userSkills: SkillEntry[];
  sourceType: 'demo' | 'pdf' | 'profile';
  sourceLabel: string;
}): AnalysisResult {
  const { userId, career, userSkills, sourceType, sourceLabel } = params;

  // Build normalized lookup map keeping highest level if duplicates appear
  const userSkillMap = new Map<string, SkillLevel>();
  for (const entry of userSkills) {
    const normalized = normalizeSkillName(entry.name);
    const key = normalized.toLowerCase();
    const existing = userSkillMap.get(key);
    if (!existing || SKILL_LEVEL_SCORE[entry.level] > SKILL_LEVEL_SCORE[existing]) {
      userSkillMap.set(key, entry.level);
    }
  }

  let totalWeight = 0;
  let earnedWeight = 0;
  let matchedCount = 0;
  let needsImprovementCount = 0;
  let missingCount = 0;

  const matchedSkills: string[] = [];
  const weakSkills: string[] = [];
  const missingSkills: string[] = [];
  const strongSkills: string[] = [];
  const skillComparison: SkillComparisonItem[] = [];

  for (const req of career.requiredSkills) {
    const reqScore = SKILL_LEVEL_SCORE[req.requiredLevel];
    const userLevel = userSkillMap.get(normalizeSkillName(req.name).toLowerCase()) ?? null;
    const currentScore = userLevel ? SKILL_LEVEL_SCORE[userLevel] : 0;
    const gapPoints = Math.max(0, reqScore - currentScore);

    totalWeight += req.weight;
    const ratio = Math.min(currentScore / reqScore, 1);
    earnedWeight += req.weight * ratio;

    let status: SkillGapStatus;
    let isStrong = false;

    if (currentScore === 0) {
      status = 'Missing';
      missingCount += 1;
      missingSkills.push(req.name);
    } else if (currentScore < reqScore) {
      status = 'Needs Improvement';
      needsImprovementCount += 1;
      weakSkills.push(req.name);
    } else {
      status = 'Matched';
      matchedCount += 1;
      matchedSkills.push(req.name);
      if (currentScore > reqScore || currentScore === 3) {
        isStrong = true;
        strongSkills.push(req.name);
      }
    }

    // Determine priority and gap severity based on gap points and skill importance weight
    const impactScore = gapPoints * req.weight;
    let priority: SkillPriority = 'Low';
    let severity: GapSeverity = 'None';

    if (status === 'Missing') {
      if (req.weight >= 18 || gapPoints >= 3) {
        priority = 'High';
        severity = 'Critical';
      } else if (req.weight >= 12 || gapPoints >= 2) {
        priority = 'High';
        severity = 'High';
      } else {
        priority = 'Medium';
        severity = 'Moderate';
      }
    } else if (status === 'Needs Improvement') {
      if (impactScore >= 18 || gapPoints >= 2) {
        priority = 'High';
        severity = 'High';
      } else {
        priority = 'Medium';
        severity = 'Moderate';
      }
    }

    skillComparison.push({
      skill: req.name,
      currentLevel: userLevel ?? 'None',
      currentScore,
      requiredLevel: req.requiredLevel,
      requiredScore: reqScore,
      weight: req.weight,
      status,
      priority,
      severity,
      isStrong,
      gapPoints,
    });
  }

  const totalRequiredSkills = career.requiredSkills.length;
  const skillMatchPercentage =
    totalRequiredSkills > 0 ? Math.round((matchedCount / totalRequiredSkills) * 100) : 0;
  const jobReadinessScore =
    totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;

  let overallSeverity: GapSeverity = 'None';
  if (jobReadinessScore < 45 || missingCount >= 3) {
    overallSeverity = 'Critical';
  } else if (jobReadinessScore < 70 || missingCount >= 1) {
    overallSeverity = 'High';
  } else if (needsImprovementCount > 0) {
    overallSeverity = 'Moderate';
  }

  // Generate dynamic recommended next steps from top gaps
  const prioritizedGaps = [...skillComparison]
    .filter((item) => item.status !== 'Matched')
    .sort((a, b) => b.gapPoints * b.weight - a.gapPoints * a.weight);

  const recommendedNextSteps: string[] = [];
  if (prioritizedGaps.length === 0) {
    recommendedNextSteps.push(
      `Your profile satisfies every core skill requirement for ${career.title}. Focus on building 1-2 capstone projects and mock technical interviews.`
    );
  } else {
    const topCritical = prioritizedGaps.slice(0, 2);
    for (const gap of topCritical) {
      if (gap.status === 'Missing') {
        recommendedNextSteps.push(
          `Start with ${gap.skill} (${gap.priority} Priority) — build foundational fluency up to ${gap.requiredLevel} level, as it carries ${gap.weight}% role weight.`
        );
      } else {
        recommendedNextSteps.push(
          `Level up ${gap.skill} from ${gap.currentLevel} to ${gap.requiredLevel} through hands-on project implementation.`
        );
      }
    }
    recommendedNextSteps.push(
      `Generate your personalized Learning Plan below to convert all ${prioritizedGaps.length} identified skill gaps into trackable weekly milestones.`
    );
  }

  return {
    id: `anl_${crypto.randomUUID().slice(0, 10)}`,
    userId,
    careerId: career.id,
    careerTitle: career.title,
    sourceType,
    sourceLabel,
    userSkillsSnapshot: userSkills,
    jobReadinessScore,
    skillMatchPercentage,
    totalRequiredSkills,
    matchedCount,
    needsImprovementCount,
    missingCount,
    strongSkills,
    matchedSkills,
    weakSkills,
    missingSkills,
    overallSeverity,
    skillComparison,
    recommendedNextSteps,
    isSimulatedAI: true,
    methodologyNote:
      'Simulated AI weighted skill-gap comparison using skill level scoring (Beginner=1, Intermediate=2, Advanced=3) and role importance weights for demonstration.',
    createdAt: new Date().toISOString(),
  };
}

export function buildLearningTasksFromAnalysis(analysis: AnalysisResult): LearningTask[] {
  const now = new Date().toISOString();
  const gaps = analysis.skillComparison
    .filter((item) => item.status === 'Missing' || item.status === 'Needs Improvement')
    .sort((a, b) => b.gapPoints * b.weight - a.gapPoints * a.weight);

  return gaps.map((gap) => {
    const resource = getLearningResourceForSkill(gap.skill);
    return {
      id: `tsk_${crypto.randomUUID().slice(0, 10)}`,
      userId: analysis.userId,
      analysisId: analysis.id,
      careerTitle: analysis.careerTitle,
      skillName: gap.skill,
      currentLevel: gap.currentLevel,
      targetLevel: gap.requiredLevel,
      topics: resource.topics,
      courseTitle: resource.courseTitle,
      provider: resource.provider,
      resourceUrl: resource.resourceUrl,
      suggestedProject: resource.suggestedProject,
      estimatedHours: resource.estimatedHours,
      difficulty: resource.difficulty,
      priority: gap.priority,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
  });
}

export function recommendBestCareer(userSkills: SkillEntry[], careers: CareerRole[]): {
  career: CareerRole;
  readinessScore: number;
  matchPercentage: number;
} | null {
  if (!careers.length) return null;
  let best: { career: CareerRole; readinessScore: number; matchPercentage: number } | null = null;

  for (const career of careers) {
    const sim = performSkillGapAnalysis({
      userId: 'preview',
      career,
      userSkills,
      sourceType: 'profile',
      sourceLabel: 'Profile Match',
    });
    if (!best || sim.jobReadinessScore > best.readinessScore) {
      best = {
        career,
        readinessScore: sim.jobReadinessScore,
        matchPercentage: sim.skillMatchPercentage,
      };
    }
  }
  return best;
}
