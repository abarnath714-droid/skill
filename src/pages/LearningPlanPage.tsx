import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FolderGit2,
  PlayCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { api } from '../services/api';
import { LearningTask, TaskStatus } from '../types';

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function LearningPlanPage() {
  const [searchParams] = useSearchParams();
  const filterAnalysisId = searchParams.get('analysisId') || undefined;

  const [tasks, setTasks] = useState<LearningTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [bannerMessage, setBannerMessage] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.learning
      .list(filterAnalysisId ? { analysisId: filterAnalysisId } : undefined)
      .then((res) => {
        if (active) setTasks(res.tasks);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load learning tasks.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filterAnalysisId]);

  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    setUpdatingId(taskId);
    setError('');
    try {
      const res = await api.learning.updateStatus(taskId, newStatus);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? res.task : t)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update task status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleGenerateLatest = async () => {
    setGenerating(true);
    setError('');
    setBannerMessage('');
    try {
      const res = await api.learning.generate();
      setBannerMessage(res.message);
      const listRes = await api.learning.list();
      setTasks(listRes.tasks);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate learning plan.');
    } finally {
      setGenerating(false);
    }
  };

  const filteredTasks = useMemo(() => {
    if (statusFilter === 'all') return tasks;
    return tasks.filter((t) => t.status === statusFilter);
  }, [tasks, statusFilter]);

  const counts = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
    const pending = tasks.filter((t) => t.status === 'pending').length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, inProgress, pending, pct };
  }, [tasks]);

  return (
    <DashboardLayout>
      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-28 bg-white border border-slate-200 rounded-2xl" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-64 bg-white border border-slate-200 rounded-2xl" />
            <div className="h-64 bg-white border border-slate-200 rounded-2xl" />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header & Dynamic Progress Strip */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-indigo-700">
                  Simulated AI Recommendations · Persistent Learning Roadmap
                </p>
                <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
                  Personalized Learning Plan
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Curated study topics, courses, and portfolio projects mapped directly to your
                  missing and weak skills.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handleGenerateLatest}
                  disabled={generating}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-slate-900 to-indigo-800 hover:opacity-95 rounded-xl transition-opacity disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{generating ? 'Syncing Plan...' : 'Sync from Latest Analysis'}</span>
                </button>
                <Link
                  to="/progress"
                  className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap"
                >
                  View Progress
                </Link>
              </div>
            </div>

            {bannerMessage && (
              <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-900">
                {bannerMessage}
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700"
              >
                {error}
              </div>
            )}

            {/* Progress Bar & Filter Controls */}
            <div className="pt-5 border-t border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex-1 max-w-md space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">
                    Completion: {counts.completed} of {counts.total} tasks
                  </span>
                  <span className="font-mono font-semibold text-indigo-700 tabular-nums">
                    {counts.pct}%
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-300"
                    style={{ width: `${counts.pct}%` }}
                  />
                </div>
              </div>

              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0">
                {(
                  [
                    { key: 'all', label: `All (${counts.total})` },
                    { key: 'pending', label: `Pending (${counts.pending})` },
                    { key: 'in_progress', label: `In Progress (${counts.inProgress})` },
                    { key: 'completed', label: `Completed (${counts.completed})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStatusFilter(tab.key)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      statusFilter === tab.key
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Learning Task Cards */}
          {filteredTasks.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
              <BookOpen className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <h3 className="font-display text-lg font-bold text-slate-900">
                {tasks.length === 0 ? 'No learning tasks generated yet' : 'No tasks match this filter'}
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 max-w-md mx-auto">
                {tasks.length === 0
                  ? 'Run a skill gap analysis and click "Generate Learning Plan" to receive tailored modules and projects.'
                  : 'Try switching the status filter above to see your other learning tasks.'}
              </p>
              {tasks.length === 0 && (
                <Link
                  to="/analyze"
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-xl"
                >
                  Run Skill Analysis
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredTasks.map((task) => {
                const isUpdating = updatingId === task.id;
                const safeUrl = isSafeHttpUrl(task.resourceUrl) ? task.resourceUrl : '#';

                return (
                  <article
                    key={task.id}
                    className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between space-y-5"
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs text-slate-500">
                            {task.careerTitle} · {task.priority} Priority · {task.difficulty}
                          </p>
                          <h3 className="font-display text-xl font-bold text-slate-900 mt-1">
                            {task.skillName}
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Current: {task.currentLevel} → Target: {task.targetLevel}
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold ${
                              task.status === 'completed'
                                ? 'text-emerald-700'
                                : task.status === 'in_progress'
                                  ? 'text-indigo-700'
                                  : 'text-slate-500'
                            }`}
                          >
                            {task.status === 'completed' ? (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            ) : task.status === 'in_progress' ? (
                              <PlayCircle className="w-3.5 h-3.5" />
                            ) : (
                              <Clock className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {task.status === 'completed'
                                ? 'Completed'
                                : task.status === 'in_progress'
                                  ? 'In Progress'
                                  : 'Pending'}
                            </span>
                          </span>
                          <p className="font-mono text-xs text-slate-500 mt-1 tabular-nums">
                            {task.estimatedHours} hrs est.
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-slate-800 mb-1.5">
                          Core Learning Topics
                        </p>
                        <ul className="space-y-1 text-xs text-slate-600">
                          {task.topics.map((topic, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-indigo-600 font-mono">·</span>
                              <span>{topic}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2 text-slate-700">
                            <BookOpen className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-semibold text-slate-900">
                                {task.courseTitle}
                              </span>
                              <span className="text-slate-500"> · {task.provider}</span>
                            </div>
                          </div>
                          {safeUrl !== '#' && (
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-indigo-700 hover:text-indigo-900 shrink-0"
                            >
                              <span>Open</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>

                        <div className="flex items-start gap-2 text-slate-700">
                          <FolderGit2 className="w-3.5 h-3.5 text-violet-700 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-semibold text-slate-900">Project: </span>
                            <span>{task.suggestedProject}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
                      {task.status !== 'completed' ? (
                        <>
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => handleStatusChange(task.id, 'completed')}
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{isUpdating ? 'Saving...' : 'Mark Complete'}</span>
                          </button>

                          {task.status !== 'in_progress' && (
                            <button
                              type="button"
                              disabled={isUpdating}
                              onClick={() => handleStatusChange(task.id, 'in_progress')}
                              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                            >
                              <PlayCircle className="w-3.5 h-3.5" />
                              <span>Mark In Progress</span>
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleStatusChange(task.id, 'pending')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reset to Pending</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
