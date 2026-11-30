import {
  AnalysisResult,
  CareerRole,
  DashboardSummary,
  DemoResumeProfile,
  LearningTask,
  ProgressSnapshot,
  SkillEntry,
  TaskStatus,
  UserProfile,
} from '../types';

const API_BASE = ((import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_BASE_URL || '').replace(/\/$/, '');

// Hold Bearer token strictly in module memory (never localStorage/sessionStorage).
// Persistence across page refresh is handled server-side via HttpOnly session cookies.
let memoryToken: string | null = null;

export function setInMemoryToken(token: string | null): void {
  memoryToken = token;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers);

  if (method !== 'GET' && method !== 'HEAD') {
    headers.set('X-Requested-With', 'SkillBridgeClient');
  }

  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (memoryToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${memoryToken}`);
  }

  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;

  let res: Response;
  try {
    res = await fetch(url, {
      ...options,
      method,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new Error(
      'Unable to connect to the SkillBridge AI backend server. Please verify the server is running on port 3000 (npm run dev).'
    );
  }

  const contentType = res.headers.get('content-type') || '';
  let data: Record<string, unknown> | null = null;
  if (contentType.includes('application/json')) {
    try {
      data = (await res.json()) as Record<string, unknown>;
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    const message =
      (data && typeof data.error === 'string' && data.error) ||
      (data && typeof data.message === 'string' && data.message) ||
      `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  if (!data) {
    throw new Error('Unexpected response format from server. Expected JSON.');
  }

  return data as T;
}

export const api = {
  auth: {
    register(payload: {
      name: string;
      email: string;
      password: string;
      confirmPassword: string;
    }) {
      return request<{ user: UserProfile; token: string }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },
    login(payload: { email: string; password: string }) {
      return request<{ user: UserProfile; token: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },
    logout() {
      return request<{ message: string }>('/api/auth/logout', {
        method: 'POST',
      });
    },
    me() {
      return request<{ user: UserProfile }>('/api/auth/me');
    },
  },

  profile: {
    get() {
      return request<{ profile: UserProfile }>('/api/profile');
    },
    update(payload: {
      name: string;
      email: string;
      education: string;
      college: string;
      targetJobRole: string;
      skills: SkillEntry[];
    }) {
      return request<{ profile: UserProfile; message: string }>('/api/profile', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    },
  },

  resumes: {
    getDemoProfiles() {
      return request<{ resumes: DemoResumeProfile[] }>('/api/resumes/demo');
    },
    parsePdf(file: File) {
      const formData = new FormData();
      formData.append('resume', file);
      return request<{
        success: boolean;
        extractedTextSnippet: string;
        detectedSkills: SkillEntry[];
        pageCount: number;
        message: string;
      }>('/api/resumes/parse', {
        method: 'POST',
        body: formData,
      });
    },
  },

  careers: {
    list() {
      return request<{ careers: CareerRole[] }>('/api/careers');
    },
    getById(id: string) {
      return request<{ career: CareerRole }>(`/api/careers/${encodeURIComponent(id)}`);
    },
  },

  analysis: {
    run(payload: {
      careerId: string;
      demoResumeId?: string;
      skills?: SkillEntry[];
      sourceType?: 'demo' | 'pdf' | 'profile';
      sourceLabel?: string;
    }) {
      return request<{ analysis: AnalysisResult }>('/api/analysis', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    },
    history() {
      return request<{ analyses: AnalysisResult[] }>('/api/analysis/history');
    },
    getById(id: string) {
      return request<{ analysis: AnalysisResult }>(`/api/analysis/${encodeURIComponent(id)}`);
    },
  },

  learning: {
    list(params?: { analysisId?: string; status?: TaskStatus }) {
      const search = new URLSearchParams();
      if (params?.analysisId) search.set('analysisId', params.analysisId);
      if (params?.status) search.set('status', params.status);
      const qs = search.toString();
      return request<{ tasks: LearningTask[] }>(`/api/learning${qs ? `?${qs}` : ''}`);
    },
    generate(analysisId?: string) {
      return request<{
        tasks: LearningTask[];
        analysisId: string;
        careerTitle: string;
        message: string;
      }>('/api/learning/generate', {
        method: 'POST',
        body: JSON.stringify({ analysisId }),
      });
    },
    updateStatus(taskId: string, status: TaskStatus) {
      return request<{ task: LearningTask; progress: ProgressSnapshot }>(
        `/api/learning/${encodeURIComponent(taskId)}`,
        {
          method: 'PUT',
          body: JSON.stringify({ status }),
        }
      );
    },
  },

  progress: {
    get() {
      return request<{ progress: ProgressSnapshot }>('/api/progress');
    },
  },

  dashboard: {
    get() {
      return request<{ dashboard: DashboardSummary }>('/api/dashboard');
    },
  },
};
