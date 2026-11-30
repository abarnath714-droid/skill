import { hashPassword } from '../services/authService.ts';
import {
  buildLearningTasksFromAnalysis,
  performSkillGapAnalysis,
} from '../services/skillGapService.ts';
import type {
  AnalysisResult,
  CareerRole,
  DemoResumeProfile,
  LearningTask,
  UserRecord,
} from '../types.ts';

export const SEED_DEMO_RESUMES: DemoResumeProfile[] = [
  {
    id: 'demo-cs-student',
    title: 'Computer Science Student',
    subtitle: 'B.Tech CS · Core Programming & Databases',
    education: 'B.Tech in Computer Science (Final Year)',
    summary:
      'Undergraduate CS student with strong web markup fundamentals, intermediate Python and SQL experience, and foundational Java & JavaScript coursework.',
    projects: [
      'Library SQL Inventory System',
      'Python Gradebook CLI Tool',
      'Personal Portfolio Static Website',
    ],
    skills: [
      { name: 'Python', level: 'Intermediate' },
      { name: 'HTML', level: 'Advanced' },
      { name: 'CSS', level: 'Intermediate' },
      { name: 'JavaScript', level: 'Beginner' },
      { name: 'SQL', level: 'Intermediate' },
      { name: 'Java', level: 'Beginner' },
      { name: 'Communication', level: 'Intermediate' },
    ],
  },
  {
    id: 'demo-data-student',
    title: 'Data Student',
    subtitle: 'B.Sc / B.Tech Data Science · Analytics & ML Foundations',
    education: 'B.Tech in Artificial Intelligence & Data Science',
    summary:
      'Analytics-focused student proficient in SQL querying and statistical reasoning, actively developing Python data pipelines, Power BI dashboards, and introductory ML models.',
    projects: [
      'Retail Sales SQL Cohort Analysis',
      'Customer Churn Logistic Regression Notebook',
      'Campus Placement KPI Excel Workbook',
    ],
    skills: [
      { name: 'Python', level: 'Intermediate' },
      { name: 'SQL', level: 'Advanced' },
      { name: 'Excel', level: 'Intermediate' },
      { name: 'Power BI', level: 'Beginner' },
      { name: 'Machine Learning', level: 'Beginner' },
      { name: 'Statistics', level: 'Intermediate' },
    ],
  },
  {
    id: 'demo-web-student',
    title: 'Web Development Student',
    subtitle: 'Full-Stack Web Track · Frontend & Node.js Foundations',
    education: 'B.E. in Information Technology',
    summary:
      'Web development enthusiast with advanced HTML/CSS craftsmanship, solid Git collaboration habits, and growing hands-on experience building React and Node.js apps.',
    projects: [
      'Responsive SaaS Landing Page Clone',
      'React Weather & Bookmark Dashboard',
      'Express Notes CRUD API',
    ],
    skills: [
      { name: 'HTML', level: 'Advanced' },
      { name: 'CSS', level: 'Advanced' },
      { name: 'JavaScript', level: 'Intermediate' },
      { name: 'React', level: 'Beginner' },
      { name: 'Node.js', level: 'Beginner' },
      { name: 'Git', level: 'Intermediate' },
    ],
  },
];

export const SEED_CAREERS: CareerRole[] = [
  {
    id: 'frontend-developer',
    title: 'Frontend Developer',
    category: 'Web Engineering',
    description:
      'Builds accessible, responsive, high-performance user interfaces using modern JavaScript, React, and semantic web standards.',
    averageSalary: '$75,000 – $125,000',
    demandOutlook: 'High Growth',
    requiredSkills: [
      { name: 'HTML', requiredLevel: 'Advanced', weight: 15 },
      { name: 'CSS', requiredLevel: 'Advanced', weight: 15 },
      { name: 'JavaScript', requiredLevel: 'Advanced', weight: 25 },
      { name: 'React', requiredLevel: 'Intermediate', weight: 20 },
      { name: 'Git', requiredLevel: 'Intermediate', weight: 10 },
      { name: 'Responsive Design', requiredLevel: 'Intermediate', weight: 15 },
    ],
  },
  {
    id: 'backend-developer',
    title: 'Backend Developer',
    category: 'Systems & APIs',
    description:
      'Architects reliable REST APIs, relational data models, authentication flows, and containerized server infrastructure.',
    averageSalary: '$85,000 – $135,000',
    demandOutlook: 'Strong Demand',
    requiredSkills: [
      { name: 'Node.js', requiredLevel: 'Advanced', weight: 22 },
      { name: 'SQL', requiredLevel: 'Advanced', weight: 22 },
      { name: 'REST APIs', requiredLevel: 'Advanced', weight: 18 },
      { name: 'Python', requiredLevel: 'Intermediate', weight: 12 },
      { name: 'Git', requiredLevel: 'Intermediate', weight: 10 },
      { name: 'Authentication & Security', requiredLevel: 'Intermediate', weight: 10 },
      { name: 'Docker', requiredLevel: 'Beginner', weight: 6 },
    ],
  },
  {
    id: 'full-stack-developer',
    title: 'Full Stack Developer',
    category: 'Web Engineering',
    description:
      'Delivers end-to-end web products spanning responsive React frontends, Node.js REST APIs, and persistent SQL databases.',
    averageSalary: '$85,000 – $140,000',
    demandOutlook: 'Very High Demand',
    requiredSkills: [
      { name: 'HTML', requiredLevel: 'Advanced', weight: 10 },
      { name: 'CSS', requiredLevel: 'Advanced', weight: 10 },
      { name: 'JavaScript', requiredLevel: 'Advanced', weight: 20 },
      { name: 'React', requiredLevel: 'Intermediate', weight: 18 },
      { name: 'Node.js', requiredLevel: 'Intermediate', weight: 16 },
      { name: 'SQL', requiredLevel: 'Intermediate', weight: 12 },
      { name: 'REST APIs', requiredLevel: 'Intermediate', weight: 8 },
      { name: 'Git', requiredLevel: 'Intermediate', weight: 6 },
    ],
  },
  {
    id: 'data-analyst',
    title: 'Data Analyst',
    category: 'Data & Analytics',
    description:
      'Transforms raw operational datasets into clear SQL insights, statistical models, and executive Power BI dashboards.',
    averageSalary: '$70,000 – $115,000',
    demandOutlook: 'High Growth',
    requiredSkills: [
      { name: 'Python', requiredLevel: 'Intermediate', weight: 16 },
      { name: 'SQL', requiredLevel: 'Advanced', weight: 24 },
      { name: 'Excel', requiredLevel: 'Advanced', weight: 16 },
      { name: 'Statistics', requiredLevel: 'Intermediate', weight: 16 },
      { name: 'Power BI', requiredLevel: 'Intermediate', weight: 14 },
      { name: 'Data Visualization', requiredLevel: 'Intermediate', weight: 14 },
    ],
  },
  {
    id: 'ai-engineer',
    title: 'AI Engineer',
    category: 'Applied AI & ML',
    description:
      'Develops, evaluates, and deploys machine learning and deep learning pipelines backed by strong Python and math foundations.',
    averageSalary: '$105,000 – $165,000',
    demandOutlook: 'Rapid Expansion',
    requiredSkills: [
      { name: 'Python', requiredLevel: 'Advanced', weight: 24 },
      { name: 'Machine Learning', requiredLevel: 'Advanced', weight: 24 },
      { name: 'Deep Learning', requiredLevel: 'Intermediate', weight: 16 },
      { name: 'Statistics', requiredLevel: 'Intermediate', weight: 12 },
      { name: 'Linear Algebra', requiredLevel: 'Intermediate', weight: 10 },
      { name: 'SQL', requiredLevel: 'Intermediate', weight: 8 },
      { name: 'Git', requiredLevel: 'Intermediate', weight: 6 },
    ],
  },
  {
    id: 'software-engineer',
    title: 'Software Engineer',
    category: 'Core Engineering',
    description:
      'Solves complex algorithmic and system architecture challenges with clean, maintainable code across languages and teams.',
    averageSalary: '$90,000 – $150,000',
    demandOutlook: 'Steady High Demand',
    requiredSkills: [
      { name: 'Data Structures & Algorithms', requiredLevel: 'Advanced', weight: 25 },
      { name: 'Python', requiredLevel: 'Intermediate', weight: 16 },
      { name: 'Java', requiredLevel: 'Intermediate', weight: 16 },
      { name: 'SQL', requiredLevel: 'Intermediate', weight: 14 },
      { name: 'Git', requiredLevel: 'Advanced', weight: 10 },
      { name: 'System Design', requiredLevel: 'Intermediate', weight: 12 },
      { name: 'Communication', requiredLevel: 'Intermediate', weight: 7 },
    ],
  },
  {
    id: 'ui-ux-designer',
    title: 'UI/UX Designer',
    category: 'Product Design',
    description:
      'Crafts intuitive user journeys, research-backed wireframes, and accessible Figma design systems with frontend awareness.',
    averageSalary: '$72,000 – $120,000',
    demandOutlook: 'Strong Demand',
    requiredSkills: [
      { name: 'Figma', requiredLevel: 'Advanced', weight: 24 },
      { name: 'UI Design', requiredLevel: 'Advanced', weight: 22 },
      { name: 'Wireframing & Prototyping', requiredLevel: 'Advanced', weight: 20 },
      { name: 'UX Research', requiredLevel: 'Intermediate', weight: 16 },
      { name: 'Communication', requiredLevel: 'Intermediate', weight: 8 },
      { name: 'HTML', requiredLevel: 'Beginner', weight: 5 },
      { name: 'CSS', requiredLevel: 'Beginner', weight: 5 },
    ],
  },
];

export function createInitialSeedBundle(): {
  users: UserRecord[];
  demoResumes: DemoResumeProfile[];
  careers: CareerRole[];
  analyses: AnalysisResult[];
  learningTasks: LearningTask[];
} {
  const now = new Date().toISOString();
  const demoUserId = 'usr_demo_skillbridge';

  const demoUser: UserRecord = {
    id: demoUserId,
    name: 'Aarav Mehta',
    email: 'demo@skillbridge.ai',
    passwordHash: hashPassword('Demo123!'),
    education: 'B.Tech in Computer Science & Engineering',
    college: 'National Institute of Technology',
    targetJobRole: 'Full Stack Developer',
    skills: [...SEED_DEMO_RESUMES[0].skills],
    createdAt: now,
    updatedAt: now,
  };

  const fullStackRole = SEED_CAREERS.find((c) => c.id === 'full-stack-developer') ?? SEED_CAREERS[0];
  const initialAnalysis = performSkillGapAnalysis({
    userId: demoUserId,
    career: fullStackRole,
    userSkills: demoUser.skills,
    sourceType: 'demo',
    sourceLabel: 'Computer Science Student',
  });

  const generatedTasks = buildLearningTasksFromAnalysis(initialAnalysis);
  // Pre-complete 1 task and set 1 task in progress so Dashboard & Progress show rich activity immediately
  const initialTasks = generatedTasks.map((task, idx) => {
    if (idx === 0) {
      return { ...task, status: 'in_progress' as const };
    }
    if (idx === generatedTasks.length - 1) {
      return { ...task, status: 'completed' as const };
    }
    return task;
  });

  return {
    users: [demoUser],
    demoResumes: SEED_DEMO_RESUMES,
    careers: SEED_CAREERS,
    analyses: [initialAnalysis],
    learningTasks: initialTasks,
  };
}
