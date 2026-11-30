export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface SkillEntry {
  name: string;
  level: SkillLevel;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  education: string;
  college: string;
  targetJobRole: string;
  skills: SkillEntry[];
  createdAt: string;
  updatedAt: string;
}

export type PublicUser = Omit<UserRecord, 'passwordHash'>;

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
export type ResourceDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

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
  difficulty: ResourceDifficulty;
  priority: SkillPriority;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}
