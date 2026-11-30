import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import path from 'path';
import { initializeDatabase } from './server/database/jsonStore.ts';
import { requireAuth } from './server/middleware/auth.ts';
import type { AuthenticatedRequest } from './server/middleware/auth.ts';
import analysisRoutes from './server/routes/analysisRoutes.ts';
import authRoutes from './server/routes/authRoutes.ts';
import careerRoutes from './server/routes/careerRoutes.ts';
import learningRoutes from './server/routes/learningRoutes.ts';
import profileRoutes from './server/routes/profileRoutes.ts';
import progressRoutes from './server/routes/progressRoutes.ts';
import resumeRoutes from './server/routes/resumeRoutes.ts';
import { computeDashboardSummary } from './server/services/progressService.ts';

const PORT = Number(process.env.PORT) || 3000;

function isAllowedOrigin(origin: string): boolean {
  try {
    const parsed = new URL(origin);
    if (
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname === '0.0.0.0'
    ) {
      return true;
    }
    if (parsed.hostname.endsWith('.run.app')) {
      return true;
    }
    if (process.env.APP_URL) {
      const appUrl = new URL(process.env.APP_URL);
      if (parsed.origin === appUrl.origin) return true;
    }
    return false;
  } catch {
    return false;
  }
}

async function startServer() {
  // Initialize persistent JSON database files with seed data if missing
  initializeDatabase();

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  // CORS handling for /api routes (supports local Vite dev servers & preview domains)
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin;
    if (origin && isAllowedOrigin(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader(
        'Access-Control-Allow-Headers',
        'Content-Type, Authorization, X-Requested-With'
      );
    }

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // Mount REST API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/profile', profileRoutes);
  app.use('/api/resumes', resumeRoutes);
  app.use('/api/careers', careerRoutes);
  app.use('/api/analysis', analysisRoutes);
  app.use('/api/learning', learningRoutes);
  app.use('/api/progress', progressRoutes);

  app.get('/api/dashboard', requireAuth, (req: AuthenticatedRequest, res) => {
    const dashboard = computeDashboardSummary(req.user!);
    res.json({ dashboard });
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'SkillBridge AI' });
  });

  // Catch-all for unknown /api routes so they return JSON instead of HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Global JSON error handler for /api
  app.use('/api', (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : 'Internal server error.';
    res.status(500).json({ error: message });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SkillBridge AI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SkillBridge AI server:', err);
  process.exit(1);
});
