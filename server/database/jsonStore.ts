import fs from 'fs';
import path from 'path';
import { createInitialSeedBundle } from '../data/seedData.ts';
import type {
  AnalysisResult,
  CareerRole,
  DemoResumeProfile,
  LearningTask,
  UserRecord,
} from '../types.ts';

const DB_DIR = path.resolve(process.cwd(), 'server', 'database');

const FILES = {
  users: path.join(DB_DIR, 'users.json'),
  demoResumes: path.join(DB_DIR, 'demoResumes.json'),
  careers: path.join(DB_DIR, 'careers.json'),
  analyses: path.join(DB_DIR, 'analyses.json'),
  learningTasks: path.join(DB_DIR, 'learningTasks.json'),
};

function ensureDir(): void {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
}

function writeJsonAtomic<T>(filePath: string, data: T): void {
  ensureDir();
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (!fs.existsSync(filePath)) {
      return fallback;
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    if (!raw.trim()) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function initializeDatabase(): void {
  ensureDir();
  const needsSeed =
    !fs.existsSync(FILES.users) ||
    !fs.existsSync(FILES.demoResumes) ||
    !fs.existsSync(FILES.careers) ||
    !fs.existsSync(FILES.analyses) ||
    !fs.existsSync(FILES.learningTasks);

  if (!needsSeed) return;

  const seed = createInitialSeedBundle();

  if (!fs.existsSync(FILES.users)) {
    writeJsonAtomic(FILES.users, seed.users);
  }
  if (!fs.existsSync(FILES.demoResumes)) {
    writeJsonAtomic(FILES.demoResumes, seed.demoResumes);
  }
  if (!fs.existsSync(FILES.careers)) {
    writeJsonAtomic(FILES.careers, seed.careers);
  }
  if (!fs.existsSync(FILES.analyses)) {
    writeJsonAtomic(FILES.analyses, seed.analyses);
  }
  if (!fs.existsSync(FILES.learningTasks)) {
    writeJsonAtomic(FILES.learningTasks, seed.learningTasks);
  }
}

export const db = {
  getUsers(): UserRecord[] {
    return readJsonFile<UserRecord[]>(FILES.users, []);
  },
  saveUsers(users: UserRecord[]): void {
    writeJsonAtomic(FILES.users, users);
  },

  getDemoResumes(): DemoResumeProfile[] {
    return readJsonFile<DemoResumeProfile[]>(FILES.demoResumes, []);
  },

  getCareers(): CareerRole[] {
    return readJsonFile<CareerRole[]>(FILES.careers, []);
  },

  getAnalyses(): AnalysisResult[] {
    return readJsonFile<AnalysisResult[]>(FILES.analyses, []);
  },
  saveAnalyses(analyses: AnalysisResult[]): void {
    writeJsonAtomic(FILES.analyses, analyses);
  },

  getLearningTasks(): LearningTask[] {
    return readJsonFile<LearningTask[]>(FILES.learningTasks, []);
  },
  saveLearningTasks(tasks: LearningTask[]): void {
    writeJsonAtomic(FILES.learningTasks, tasks);
  },
};
