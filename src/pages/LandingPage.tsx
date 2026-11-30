import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  FileSearch,
  Layers,
  Target,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { CareerRole } from '../types';

const HERO_IMAGE_PATH = '/src/assets/images/hero_career_bridge_1796047803664.jpg';

const HOW_IT_WORKS_STEPS = [
  {
    number: '01.',
    title: 'Select a Student Profile or Upload PDF',
    description:
      'Choose from 3 pre-built academic profiles (Computer Science, Data, or Web Development) or upload a text-based PDF resume for automated keyword detection.',
  },
  {
    number: '02.',
    title: 'Pick Your Target Engineering Role',
    description:
      'Benchmark your current capabilities against 7 curated industry roles including Full Stack Developer, Data Analyst, AI Engineer, and UI/UX Designer.',
  },
  {
    number: '03.',
    title: 'Inspect Weighted Skill Gap Diagnostics',
    description:
      'Review your Job Readiness Score, radar and bar charts, matched competencies, missing requirements, and priority-ranked skill deficits.',
  },
  {
    number: '04.',
    title: 'Complete Your Personalized Learning Plan',
    description:
      'Generate a structured roadmap with curated courses and portfolio projects, mark modules in progress or complete, and watch your readiness score climb.',
  },
];

export function LandingPage() {
  const { user } = useAuth();
  const [careers, setCareers] = useState<CareerRole[]>([]);
  const [selectedRole, setSelectedRole] = useState<CareerRole | null>(null);
  const [careersError, setCareersError] = useState('');
  const [imageError, setImageError] = useState(false);

  const loadCareers = () => {
    setCareersError('');
    api.careers
      .list()
      .then((res) => {
        setCareers(res.careers);
        if (res.careers.length > 0) setSelectedRole(res.careers[0]);
      })
      .catch((err) => {
        setCareers([]);
        setCareersError(
          err instanceof Error ? err.message : 'Unable to load career roles from backend.'
        );
      });
  };

  useEffect(() => {
    loadCareers();
  }, []);

  return (
    <div id="home" className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <Link to="/" className="whitespace-nowrap shrink-0">
            <BrandMark />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#home" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Home
            </a>
            <a href="#features" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <a href="#roles" className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0">
              Career Roles
            </a>
            {user ? (
              <Link
                to="/dashboard"
                className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
              >
                Dashboard
              </Link>
            ) : (
              <Link
                to="/login"
                className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
              >
                Login
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to={user ? '/dashboard' : '/register'}
              className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-slate-900 via-indigo-900 to-violet-700 hover:opacity-95 rounded-xl transition-opacity whitespace-nowrap shrink-0"
            >
              {user ? 'Open Workspace' : 'Get Started'}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm font-medium text-indigo-700 mb-4">
                Simulated AI Career Readiness Platform · College Demonstration Project
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] [text-wrap:balance]">
                Bridge the gap between campus coursework and engineering roles.
              </h1>
              <p className="mt-6 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                SkillBridge AI compares your resume skills against industry role benchmarks using
                weighted proficiency scoring, visualizes missing competencies, and builds a
                trackable learning roadmap.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to={user ? '/analyze' : '/register'}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-slate-900 via-indigo-900 to-violet-700 hover:opacity-95 rounded-xl transition-opacity whitespace-nowrap shrink-0"
                >
                  <span>{user ? 'Analyze Skills Now' : 'Get Started Free'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Try Demo Account</span>
                </Link>
              </div>

              <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-3 gap-6 max-w-lg">
                <div>
                  <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">7</p>
                  <p className="text-xs text-slate-500 mt-1">Target Tech Roles</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">3</p>
                  <p className="text-xs text-slate-500 mt-1">Student Demo Profiles</p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">28+</p>
                  <p className="text-xs text-slate-500 mt-1">Curated Skill Guides</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[320px] lg:h-full relative">
                {!imageError ? (
                  <img
                    src={HERO_IMAGE_PATH}
                    alt="Minimalist architectural glass steps illustrating career skill progression"
                    referrerPolicy="no-referrer"
                    onError={() => setImageError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full min-h-[320px] bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-900 p-10 flex flex-col justify-end text-white">
                    <p className="font-display text-2xl font-semibold">SkillBridge Diagnostic Engine</p>
                    <p className="text-sm text-indigo-200 mt-2">
                      Weighted proficiency comparison · Visual gap analytics · Persistent learning tracker
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Features Asymmetric Bento Grid */}
        <section id="features" className="bg-slate-50 border-y border-slate-200/80 py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl mb-12">
              <p className="text-sm font-medium text-indigo-700 mb-2">Core Capabilities</p>
              <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                Everything needed to diagnose gaps and track readiness.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Feature 1 (2 cols) */}
              <div className="md:col-span-2 bg-white border border-slate-200 rounded-2xl p-8 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center mb-5">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-xl font-semibold text-slate-900">
                    Weighted Skill Gap & Readiness Scoring
                  </h3>
                  <p className="mt-3 text-slate-600 leading-relaxed max-w-2xl">
                    Every job role defines required proficiency levels (Beginner, Intermediate,
                    Advanced) and importance weights. Our backend engine computes exact Job
                    Readiness and Skill Match percentages with Radar and Bar chart comparisons.
                  </p>
                </div>
                <div className="mt-8 pt-5 border-t border-slate-100 flex flex-wrap gap-6 text-xs text-slate-500">
                  <span>Matched vs. Missing Breakdown</span>
                  <span aria-hidden="true">·</span>
                  <span>Gap Severity & Priority Ranking</span>
                  <span aria-hidden="true">·</span>
                  <span>Persistent History</span>
                </div>
              </div>

              {/* Feature 2 (1 col) */}
              <div className="bg-white border border-slate-200 rounded-2xl p-8">
                <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-700 flex items-center justify-center mb-5">
                  <FileSearch className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-semibold text-slate-900">
                  PDF Resume Parsing & Demo Profiles
                </h3>
                <p className="mt-3 text-slate-600 leading-relaxed text-sm">
                  Upload a PDF resume for automatic keyword skill detection, or explore instantly
                  with 3 pre-configured CS, Data Science, and Web Development student profiles.
                </p>
              </div>

              {/* Feature 3 (1 col) */}
              <div className="bg-white border border-slate-200 rounded-2xl p-8">
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center mb-5">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="font-display text-xl font-semibold text-slate-900">
                  Actionable Learning Roadmaps
                </h3>
                <p className="mt-3 text-slate-600 leading-relaxed text-sm">
                  Convert missing or weak skills into structured modules complete with study topics,
                  curated courses, portfolio project ideas, and estimated hours.
                </p>
              </div>

              {/* Feature 4 (2 cols) */}
              <div className="md:col-span-2 bg-white border border-slate-200 rounded-2xl p-8 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-5">
                    <Target className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-xl font-semibold text-slate-900">
                    Dynamic Progress Tracking & Readiness Lift
                  </h3>
                  <p className="mt-3 text-slate-600 leading-relaxed max-w-2xl">
                    Mark learning tasks as In Progress or Completed. Every saved update recalculates
                    your completion percentage, logged study hours, and projected Job Readiness
                    trajectory in the backend JSON store.
                  </p>
                </div>
                <div className="mt-8 pt-5 border-t border-slate-100 flex flex-wrap gap-6 text-xs text-slate-500">
                  <span>Full-Stack JSON Persistence</span>
                  <span aria-hidden="true">·</span>
                  <span>Live Trajectory Charts</span>
                  <span aria-hidden="true">·</span>
                  <span>Editable Student Profile</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-20 max-w-7xl mx-auto px-6">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-medium text-indigo-700 mb-2">Workflow</p>
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              From resume skills to a verified career roadmap in four steps.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <div key={step.number} className="border-t border-slate-200 pt-6">
                <p className="font-mono text-sm font-semibold text-indigo-700 mb-3">{step.number}</p>
                <h3 className="font-display text-lg font-semibold text-slate-900 mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Career Roles Explorer */}
        <section id="roles" className="bg-slate-50 border-t border-slate-200/80 py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <p className="text-sm font-medium text-indigo-700 mb-2">Career Benchmarks</p>
                <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                  Seven industry roles stored in our backend requirements catalog.
                </h2>
              </div>
              <Link
                to={user ? '/analyze' : '/login'}
                className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:text-indigo-900 whitespace-nowrap shrink-0"
              >
                <span>Compare your skills against a role</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {careersError ? (
              <div className="bg-white border border-red-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm text-red-700">{careersError}</p>
                <button
                  type="button"
                  onClick={loadCareers}
                  className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
                >
                  Retry Connection
                </button>
              </div>
            ) : (
              careers.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 space-y-2">
                  {careers.map((role) => {
                    const isActive = selectedRole?.id === role.id;
                    return (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => setSelectedRole(role)}
                        className={`w-full text-left px-5 py-4 rounded-xl border transition-colors flex items-center justify-between gap-4 cursor-pointer ${
                          isActive
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-900 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div>
                          <p className="font-display font-semibold text-base">{role.title}</p>
                          <p
                            className={`text-xs mt-0.5 ${
                              isActive ? 'text-slate-300' : 'text-slate-500'
                            }`}
                          >
                            {role.category} · {role.requiredSkills.length} required skills
                          </p>
                        </div>
                        <Layers className={`w-4 h-4 shrink-0 ${isActive ? 'text-indigo-300' : 'text-slate-400'}`} />
                      </button>
                    );
                  })}
                </div>

                {selectedRole && (
                  <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-8">
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
                      <div>
                        <p className="text-xs font-medium text-indigo-700">{selectedRole.category}</p>
                        <h3 className="font-display text-2xl font-bold text-slate-900 mt-1">
                          {selectedRole.title}
                        </h3>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                          {selectedRole.averageSalary}
                        </p>
                        <p className="text-xs text-slate-500">{selectedRole.demandOutlook}</p>
                      </div>
                    </div>

                    <p className="mt-5 text-slate-600 leading-relaxed">{selectedRole.description}</p>

                    <div className="mt-6">
                      <h4 className="text-sm font-semibold text-slate-900 mb-3">
                        Required Skills & Importance Weights
                      </h4>
                      <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                        {selectedRole.requiredSkills.map((req) => (
                          <div
                            key={req.name}
                            className="px-4 py-3 flex items-center justify-between text-sm bg-white"
                          >
                            <div className="flex items-center gap-2.5">
                              <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0" />
                              <span className="font-medium text-slate-900">{req.name}</span>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-slate-600 tabular-nums">
                              <span>Target: {req.requiredLevel}</span>
                              <span className="font-mono text-slate-500">{req.weight}% weight</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-7">
                      <Link
                        to={user ? `/analyze?role=${selectedRole.id}` : '/login'}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-slate-900 to-indigo-800 hover:opacity-95 rounded-xl transition-opacity"
                      >
                        <span>Analyze Fit for {selectedRole.title}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
              )
            )}
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-white border-t border-slate-200 py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <BrandMark />
            <p className="text-xs text-slate-500 mt-2">
              Simulated AI skill gap analysis & learning tracker · Academic full-stack project
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600">
            <a href="#features" className="hover:text-slate-900">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-slate-900">
              How It Works
            </a>
            <a href="#roles" className="hover:text-slate-900">
              Career Roles
            </a>
            <Link to="/login" className="hover:text-slate-900">
              Login
            </Link>
            <Link to="/register" className="hover:text-slate-900">
              Get Started
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
