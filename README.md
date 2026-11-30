# SkillBridge AI – AI Skill Gap Analysis

A complete full-stack web application for analyzing student resume skills against target tech career requirements, visualizing skill gaps, generating personalized learning plans, and tracking readiness progress.

> **Note:** Skill matching, PDF keyword extraction, and readiness calculations use simulated AI logic and curated dummy datasets stored in persistent JSON files for academic demonstration.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, Lucide React, Recharts
- **Backend:** Node.js, Express.js, REST APIs, `multer` + `pdf-parse` for PDF resume text extraction
- **Storage:** Persistent JSON database (`server/database/*.json`) with automatic seed initialization

## Demo Account

- **Email:** `demo@skillbridge.ai`
- **Password:** `Demo123!`

You can also click **One-Click Demo Login** on the `/login` page or register a new account.

## Project Structure

```text
├── server.ts                      # Unified Express + Vite server entry point (Port 3000)
├── server/
│   ├── data/
│   │   ├── learningCatalog.ts     # Curated courses, topics, projects for 28+ skills
│   │   └── seedData.ts            # Demo user, 3 demo resumes, 7 career roles
│   ├── database/
│   │   ├── jsonStore.ts           # Atomic JSON persistence & auto-seeding
│   │   ├── users.json             # Auto-generated on first boot
│   │   ├── demoResumes.json       # Auto-generated on first boot
│   │   ├── careers.json           # Auto-generated on first boot
│   │   ├── analyses.json          # Auto-generated on first boot
│   │   └── learningTasks.json     # Auto-generated on first boot
│   ├── middleware/
│   │   └── auth.ts                # HttpOnly cookie + Bearer token + CSRF middleware
│   ├── routes/
│   │   ├── authRoutes.ts
│   │   ├── profileRoutes.ts
│   │   ├── resumeRoutes.ts
│   │   ├── careerRoutes.ts
│   │   ├── analysisRoutes.ts
│   │   ├── learningRoutes.ts
│   │   └── progressRoutes.ts
│   └── services/
│       ├── authService.ts         # scrypt password hashing & HMAC-SHA256 tokens
│       ├── pdfParserService.ts    # PDF resume text extraction & skill matching
│       ├── progressService.ts     # Readiness lift & dashboard KPI calculations
│       └── skillGapService.ts     # Weighted skill comparison & learning plan builder
└── src/
    ├── components/
    ├── context/
    ├── layouts/
    ├── pages/
    ├── services/
    └── types/
```

## Running the Project

```bash
# Install dependencies
npm install

# Run both frontend and backend together on http://localhost:3000
npm run dev
```

To build for production and start:

```bash
npm run build
NODE_ENV=production npm start
```
