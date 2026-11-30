import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Clock, PlayCircle, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { api } from '../services/api';
import { ProgressSnapshot } from '../types';

export function ProgressPage() {
  const [progress, setProgress] = useState<ProgressSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.progress
      .get()
      .then((res) => {
        if (active) setProgress(res.progress);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load progress.');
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
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-28 bg-white border border-slate-200 rounded-2xl" />
            ))}
          </div>
          <div className="h-80 bg-white border border-slate-200 rounded-2xl" />
        </div>
      ) : error ? (
        <div className="bg-white border border-red-200 rounded-2xl p-6 text-sm text-red-700">
          {error}
        </div>
      ) : progress ? (
        <div className="space-y-6">
          {/* Header */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-indigo-700">
                Real-Time Milestone Tracking · {progress.latestCareerTitle}
              </p>
              <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
                Learning Progress &amp; Readiness Growth
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                Progress updates dynamically as you complete modules on your Learning Plan.
              </p>
            </div>
            <Link
              to="/learning"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-slate-900 to-indigo-800 rounded-xl whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4" />
              <span>Update Tasks</span>
            </Link>
          </section>

          {/* Metrics Row */}
          <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs text-slate-500">Total Tasks</p>
              <p className="font-mono text-3xl font-bold text-slate-900 mt-2 tabular-nums">
                {progress.totalTasks}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {progress.totalEstimatedHours} hrs planned
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs text-slate-500">Completed Tasks</p>
              <p className="font-mono text-3xl font-bold text-emerald-700 mt-2 tabular-nums">
                {progress.completedTasks}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {progress.completedHours} hrs finished
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs text-slate-500">In-Progress Tasks</p>
              <p className="font-mono text-3xl font-bold text-indigo-700 mt-2 tabular-nums">
                {progress.inProgressTasks}
              </p>
              <p className="text-xs text-slate-500 mt-1">{progress.pendingTasks} pending</p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs text-slate-500">Completion Rate</p>
              <p className="font-mono text-3xl font-bold text-slate-900 mt-2 tabular-nums">
                {progress.completionPercentage}%
              </p>
              <p className="text-xs text-slate-500 mt-1">Roadmap finished</p>
            </div>

            <div className="col-span-2 sm:col-span-1 bg-white border border-slate-200 rounded-2xl p-5">
              <p className="text-xs text-slate-500">Job Readiness Score</p>
              <p className="font-mono text-3xl font-bold text-indigo-700 mt-2 tabular-nums">
                {progress.currentReadinessScore}%
              </p>
              <p className="text-xs text-emerald-700 font-medium mt-1 tabular-nums">
                +{progress.skillImprovementPoints}% skill improvement
              </p>
            </div>
          </section>

          {/* Learning Progress Chart */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Job Readiness Progression Trajectory
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Baseline ({progress.baselineReadinessScore}%) → Current (
                  {progress.currentReadinessScore}%) → Role Goal (100%)
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <TrendingUp className="w-4 h-4" />
                <span>+{progress.skillImprovementPoints}% gained from roadmap</span>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={progress.progressChartSeries}
                  margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="readinessFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#4F46E5" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="step"
                    tick={{ fontSize: 12, fill: '#475569' }}
                    axisLine={{ stroke: '#CBD5E1' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 12, fill: '#475569' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                    formatter={(val) => [`${val}%`, 'Readiness']}
                  />
                  <Area
                    type="monotone"
                    dataKey="readiness"
                    stroke="#4F46E5"
                    strokeWidth={2.5}
                    fill="url(#readinessFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Skill Improvement Breakdown Table */}
          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Skill Improvement Breakdown
              </h3>
              <Link
                to="/learning"
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-700 hover:underline"
              >
                <span>Open Tasks</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {progress.skillProgressBreakdown.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-6">Skill</th>
                      <th className="py-3 px-4">Target Transition</th>
                      <th className="py-3 px-4">Est. Hours</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-6 text-right">Readiness Lift</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {progress.skillProgressBreakdown.map((item) => (
                      <tr key={item.skillName} className="hover:bg-slate-50/60">
                        <td className="py-3.5 px-6 font-medium text-slate-900">{item.skillName}</td>
                        <td className="py-3.5 px-4 text-xs text-slate-600">
                          {item.currentLevel} → {item.targetLevel}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-slate-600 tabular-nums">
                          {item.estimatedHours}h
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                              item.status === 'completed'
                                ? 'text-emerald-700'
                                : item.status === 'in_progress'
                                  ? 'text-indigo-700'
                                  : 'text-slate-500'
                            }`}
                          >
                            {item.status === 'completed' ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : item.status === 'in_progress' ? (
                              <PlayCircle className="w-3.5 h-3.5" />
                            ) : (
                              <Clock className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {item.status === 'completed'
                                ? 'Completed'
                                : item.status === 'in_progress'
                                  ? 'In Progress'
                                  : 'Pending'}
                            </span>
                          </span>
                        </td>
                        <td className="py-3.5 px-6 text-right font-mono text-xs font-semibold text-emerald-700 tabular-nums">
                          +{item.readinessContribution}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center text-sm text-slate-500">
                No learning tasks found yet. Generate a learning plan from your analysis results to
                track progress here.
              </div>
            )}
          </section>
        </div>
      ) : null}
    </DashboardLayout>
  );
}
