export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface SkillEntry {
  name: string;
  level: SkillLevel;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  education: string;
  college: string;
  targetJobRole: string;
  skills: SkillEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface DemoResumeProfile {
  id: string;
  title: string;
  subtitle: string;
  education: string;
  summary: string;
  projects: string[];
  skills: SkillEntry[];
}

export interface CareerRequiredSkill {
  name: string;
  requiredLevel: SkillLevel;
  weight: number;
}

export interface CareerRole {
  id: string;
  title: string;
  category: string;
  description: string;
  averageSalary: string;
  demandOutlook: string;
  requiredSkills: CareerRequiredSkill[];
}

export type SkillGapStatus = 'Matched' | 'Needs Improvement' | 'Missing';
export type SkillPriority = 'High' | 'Medium' | 'Low';
export type GapSeverity = 'Critical' | 'High' | 'Moderate' | 'None';

export interface SkillComparisonItem {
  skill: string;
  currentLevel: SkillLevel | 'None';
  currentScore: number;
  requiredLevel: SkillLevel;
  requiredScore: number;
  weight: number;
  status: SkillGapStatus;
  priority: SkillPriority;
  severity: GapSeverity;
  isStrong: boolean;
  gapPoints: number;
}

export interface AnalysisResult {
  id: string;
  userId: string;
  careerId: string;
  careerTitle: string;
  sourceType: 'demo' | 'pdf' | 'profile';
  sourceLabel: string;
  userSkillsSnapshot: SkillEntry[];
  jobReadinessScore: number;
  skillMatchPercentage: number;
  totalRequiredSkills: number;
  matchedCount: number;
  needsImprovementCount: number;
  missingCount: number;
  strongSkills: string[];
  matchedSkills: string[];
  weakSkills: string[];
  missingSkills: string[];
  overallSeverity: GapSeverity;
  skillComparison: SkillComparisonItem[];
  recommendedNextSteps: string[];
  isSimulatedAI: boolean;
  methodologyNote: string;
  createdAt: string;
}

export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export interface LearningTask {
  id: string;
  userId: string;
  analysisId: string;
  careerTitle: string;
  skillName: string;
  currentLevel: SkillLevel | 'None';
  targetLevel: SkillLevel;
  topics: string[];
  courseTitle: string;
  provider: string;
  resourceUrl: string;
  suggestedProject: string;
  estimatedHours: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  priority: SkillPriority;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}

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
    status: TaskStatus;
    priority: SkillPriority;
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

export interface DashboardSummary {
  user: UserProfile;
  overallReadinessScore: number;
  baselineReadinessScore: number;
  totalIdentifiedSkills: number;
  matchedSkillsCount: number;
  needsImprovementCount: number;
  missingSkillsCount: number;
  completedLearningTasks: number;
  totalLearningTasks: number;
  latestAnalysis: AnalysisResult | null;
  totalAnalysesCount: number;
  recommendedCareer: {
    id: string;
    title: string;
    category: string;
    readinessScore: number;
    matchPercentage: number;
    description: string;
  } | null;
  skillDistribution: Array<{
    name: string;
    value: number;
    fill: string;
  }>;
  recentActivity: Array<{
    id: string;
    type: 'analysis' | 'task';
    title: string;
    detail: string;
    timestamp: string;
  }>;
}
