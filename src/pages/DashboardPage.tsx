import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookCheck,
  Compass,
  Layers,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { api } from '../services/api';
import { DashboardSummary } from '../types';

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.dashboard
      .get()
      .then((res) => {
        if (active) setSummary(res.dashboard);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <DashboardLayout>
      {loading ? (
        <div className="space-y-6 animate-pulse">
          <div className="h-28 bg-white border border-slate-200 rounded-2xl" />
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="h-28 bg-white border border-slate-200 rounded-2xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 h-80 bg-white border border-slate-200 rounded-2xl" />
            <div className="lg:col-span-5 h-80 bg-white border border-slate-200 rounded-2xl" />
          </div>
        </div>
      ) : error ? (
        <div className="bg-white border border-red-200 rounded-2xl p-6 text-red-700 text-sm">
          {error}
        </div>
      ) : summary ? (
        <div className="space-y-6">
          {/* Welcome Header */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-medium text-indigo-700">
                Simulated AI Skill Diagnostics · {summary.user.education || 'Student Workspace'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                Welcome back, {summary.user.name}
              </h2>
              <p className="text-sm text-slate-600 mt-2 max-w-2xl">
                Target Career: <span className="font-semibold text-slate-900">{summary.user.targetJobRole}</span>
                {summary.user.college ? ` · ${summary.user.college}` : ''}. Track your skill gaps,
                completed learning modules, and real-time job readiness.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/analyze"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-slate-900 via-indigo-900 to-violet-700 hover:opacity-95 rounded-xl transition-opacity whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                <span>Analyze Skills</span>
              </Link>
              {summary.latestAnalysis && (
                <Link
                  to={`/results/${summary.latestAnalysis.id}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap"
                >
                  <span>View Latest Report</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </section>

          {/* KPI Strip */}
          <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">Overall Job Readiness</p>
              <p className="font-mono text-3xl font-bold text-indigo-700 mt-2 tabular-nums">
                {summary.overallReadinessScore}%
              </p>
              <p className="text-xs text-slate-500 mt-1.5">
                {summary.latestAnalysis
                  ? `Baseline ${summary.baselineReadinessScore}%`
                  : 'Profile estimate'}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">Total Identified Skills</p>
              <p className="font-mono text-3xl font-bold text-slate-900 mt-2 tabular-nums">
                {summary.totalIdentifiedSkills}
              </p>
              <p className="text-xs text-slate-500 mt-1.5">Saved in profile</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">Matched Skills</p>
              <p className="font-mono text-3xl font-bold text-emerald-700 mt-2 tabular-nums">
                {summary.matchedSkillsCount}
              </p>
              <p className="text-xs text-slate-500 mt-1.5">Meets role target</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">Missing Skills</p>
              <p className="font-mono text-3xl font-bold text-red-700 mt-2 tabular-nums">
                {summary.missingSkillsCount}
              </p>
              <p className="text-xs text-slate-500 mt-1.5">
                {summary.needsImprovementCount} need improvement
              </p>
            </div>

            <div className="col-span-2 sm:col-span-1 bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs font-medium text-slate-500">Completed Tasks</p>
              <p className="font-mono text-3xl font-bold text-slate-900 mt-2 tabular-nums">
                {summary.completedLearningTasks}
                <span className="text-base font-normal text-slate-400">
                  /{summary.totalLearningTasks}
                </span>
              </p>
              <p className="text-xs text-slate-500 mt-1.5">Learning roadmap</p>
            </div>
          </section>

          {/* Main Grid: Skill Distribution + Latest Analysis & Recommended Career */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Skill Distribution Chart */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col">
              <div className="flex items-center justify-between gap-4 mb-6">
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Skill Distribution Overview
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {summary.latestAnalysis
                      ? `Latest comparison for ${summary.latestAnalysis.careerTitle} (${summary.latestAnalysis.sourceLabel})`
                      : 'Run an analysis to visualize matched vs. missing skills'}
                  </p>
                </div>
                <Link
                  to="/results"
                  className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 whitespace-nowrap"
                >
                  Full Breakdown
                </Link>
              </div>

              {summary.skillDistribution.length > 0 ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={summary.skillDistribution}
                      margin={{ top: 10, right: 16, left: -12, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 12, fill: '#475569' }}
                        axisLine={{ stroke: '#CBD5E1' }}
                        tickLine={false}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 12, fill: '#475569' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        cursor={{ fill: '#F8FAFC' }}
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #E2E8F0',
                          fontSize: '12px',
                        }}
                      />
                      <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={68}>
                        {summary.skillDistribution.map((entry) => (
                          <Cell key={entry.name} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex-1 min-h-[240px] flex flex-col items-center justify-center text-center border border-dashed border-slate-200 rounded-xl p-6">
                  <Compass className="w-8 h-8 text-slate-400 mb-3" />
                  <p className="text-sm font-semibold text-slate-900">No analysis results yet</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs">
                    Select a demo profile or upload your PDF resume to generate your first skill gap
                    report.
                  </p>
                  <Link
                    to="/analyze"
                    className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-xl"
                  >
                    Start First Analysis
                  </Link>
                </div>
              )}
            </div>

            {/* Recommended Career & Latest Analysis */}
            <div className="lg:col-span-5 space-y-6">
              {summary.recommendedCareer && (
                <div className="bg-white border border-slate-200 rounded-2xl p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-indigo-700">
                        Recommended Career Fit · {summary.recommendedCareer.category}
                      </p>
                      <h3 className="font-display text-xl font-bold text-slate-900 mt-1">
                        {summary.recommendedCareer.title}
                      </h3>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-2xl font-bold text-indigo-700 tabular-nums">
                        {summary.recommendedCareer.readinessScore}%
                      </p>
                      <p className="text-xs text-slate-500">Current fit</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                    {summary.recommendedCareer.description}
                  </p>
                  <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-500 tabular-nums">
                      {summary.recommendedCareer.matchPercentage}% direct skill match
                    </span>
                    <Link
                      to={`/analyze?role=${summary.recommendedCareer.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:text-indigo-900"
                    >
                      <span>Analyze this role</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              )}

              <div className="bg-white border border-slate-200 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    Latest Analysis Snapshot
                  </h3>
                  <Award className="w-4 h-4 text-indigo-600" />
                </div>
                {summary.latestAnalysis ? (
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Target Role</span>
                      <span className="font-semibold text-slate-900">
                        {summary.latestAnalysis.careerTitle}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Resume Source</span>
                      <span className="text-slate-800">{summary.latestAnalysis.sourceLabel}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Skill Match</span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {summary.latestAnalysis.skillMatchPercentage}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Gap Severity</span>
                      <span className="font-medium text-slate-900">
                        {summary.latestAnalysis.overallSeverity}
                      </span>
                    </div>
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <Link
                        to={`/results/${summary.latestAnalysis.id}`}
                        className="text-xs font-semibold text-indigo-700 hover:underline"
                      >
                        Inspect Charts & Table
                      </Link>
                      <Link
                        to="/learning"
                        className="text-xs font-semibold text-slate-700 hover:underline"
                      >
                        Open Learning Plan
                      </Link>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">
                    No saved analyses found yet. Click &ldquo;Analyze Skills&rdquo; to begin.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Recent Activity */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-slate-900">Recent Activity</h3>
              <Link
                to="/progress"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:text-indigo-900"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>View Progress Tracker</span>
              </Link>
            </div>

            {summary.recentActivity.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {summary.recentActivity.map((item) => (
                  <div
                    key={item.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                        {item.type === 'analysis' ? (
                          <Layers className="w-4 h-4" />
                        ) : (
                          <BookCheck className="w-4 h-4 text-emerald-700" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">{item.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{item.detail}</p>
                      </div>
                    </div>
                    <span className="font-mono text-xs text-slate-400 tabular-nums shrink-0">
                      {new Date(item.timestamp).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Activity from your skill analyses and completed modules will appear here.
              </p>
            )}
          </section>
        </div>
      ) : null}
    </DashboardLayout>
  );
}
