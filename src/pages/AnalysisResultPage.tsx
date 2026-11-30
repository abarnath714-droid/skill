import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { api } from '../services/api';
import { AnalysisResult } from '../types';

export function AnalysisResultPage() {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();

  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [generatingPlan, setGeneratingPlan] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    Promise.all([
      api.analysis.history(),
      id ? api.analysis.getById(id) : Promise.resolve(null),
    ])
      .then(([histRes, specificRes]) => {
        if (!active) return;
        setHistory(histRes.analyses);
        if (specificRes) {
          setAnalysis(specificRes.analysis);
        } else if (histRes.analyses.length > 0) {
          setAnalysis(histRes.analyses[0]);
        } else {
          setAnalysis(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load analysis report.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleGenerateLearningPlan = async () => {
    if (!analysis) return;
    setGeneratingPlan(true);
    setError('');
    try {
      await api.learning.generate(analysis.id);
      navigate(`/learning?analysisId=${encodeURIComponent(analysis.id)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate learning plan.');
    } finally {
      setGeneratingPlan(false);
    }
  };

  const radarData =
    analysis?.skillComparison.map((item) => ({
      skill: item.skill,
      Current: item.currentScore,
      Required: item.requiredScore,
    })) ?? [];

  const barData =
    analysis?.skillComparison.map((item) => ({
      skill: item.skill,
      Current: item.currentScore,
      Required: item.requiredScore,
    })) ?? [];

  const statusDistribution = analysis
    ? [
        { name: 'Matched', value: analysis.matchedCount, color: '#16A34A' },
        { name: 'Needs Improvement', value: analysis.needsImprovementCount, color: '#D97706' },
        { name: 'Missing', value: analysis.missingCount, color: '#DC2626' },
      ].filter((d) => d.value > 0)
    : [];

  return (
    <DashboardLayout>
      {loading ? (
        <div className="space-y-6 animate-pulse">
          <div className="h-32 bg-white border border-slate-200 rounded-2xl" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-80 bg-white border border-slate-200 rounded-2xl" />
            <div className="h-80 bg-white border border-slate-200 rounded-2xl" />
          </div>
        </div>
      ) : error ? (
        <div className="bg-white border border-red-200 rounded-2xl p-6 text-sm text-red-700">
          {error}
        </div>
      ) : !analysis ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Compass className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h2 className="font-display text-xl font-bold text-slate-900">
            No Skill Gap Analyses Found
          </h2>
          <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto">
            Run your first skill gap analysis by selecting a demo profile or uploading a PDF resume.
          </p>
          <Link
            to="/analyze"
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-slate-900 to-indigo-800 rounded-xl"
          >
            <span>Analyze Skills Now</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* History Selector + Summary Header */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-indigo-700">
                  Simulated AI Diagnostic Report · {analysis.sourceLabel} ·{' '}
                  {new Date(analysis.createdAt).toLocaleDateString()}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
                  {analysis.careerTitle} Skill Gap Analysis
                </h2>
                <p className="text-xs text-slate-500 mt-1.5">{analysis.methodologyNote}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {history.length > 1 && (
                  <select
                    aria-label="Switch saved analysis"
                    value={analysis.id}
                    onChange={(e) => navigate(`/results/${e.target.value}`)}
                    className="px-3.5 py-2.5 text-xs font-medium bg-slate-50 border border-slate-300 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    {history.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.careerTitle} — {h.jobReadinessScore}% (
                        {new Date(h.createdAt).toLocaleDateString()})
                      </option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  onClick={handleGenerateLearningPlan}
                  disabled={generatingPlan}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-slate-900 via-indigo-900 to-violet-700 hover:opacity-95 rounded-xl transition-opacity disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>
                    {generatingPlan ? 'Generating Plan...' : 'Generate Learning Plan'}
                  </span>
                </button>
              </div>
            </div>

            {/* Key Metric Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-slate-200">
              <div>
                <p className="text-xs text-slate-500">Job Readiness Score</p>
                <p className="font-mono text-3xl font-bold text-indigo-700 mt-1 tabular-nums">
                  {analysis.jobReadinessScore}%
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Skill Match Percentage</p>
                <p className="font-mono text-3xl font-bold text-slate-900 mt-1 tabular-nums">
                  {analysis.skillMatchPercentage}%
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Gap Severity</p>
                <p className="font-display text-2xl font-bold text-slate-900 mt-1">
                  {analysis.overallSeverity}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Skill Breakdown</p>
                <p className="font-mono text-sm font-semibold text-slate-800 mt-2 tabular-nums">
                  {analysis.matchedCount} matched · {analysis.needsImprovementCount} weak ·{' '}
                  {analysis.missingCount} missing
                </p>
              </div>
            </div>
          </section>

          {/* Charts Row: Radar + Bar + Status Distribution */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Radar Chart */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Current vs. Required Proficiency Radar
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 mb-4">
                Scale: 0 = Missing · 1 = Beginner · 2 = Intermediate · 3 = Advanced
              </p>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                    <PolarGrid stroke="#CBD5E1" />
                    <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11, fill: '#334155' }} />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, 3]}
                      tickCount={4}
                      tick={{ fontSize: 10, fill: '#64748B' }}
                    />
                    <Radar
                      name="Required Level"
                      dataKey="Required"
                      stroke="#1E293B"
                      fill="#1E293B"
                      fillOpacity={0.14}
                    />
                    <Radar
                      name="Your Level"
                      dataKey="Current"
                      stroke="#6D28D9"
                      fill="#6D28D9"
                      fillOpacity={0.32}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                      }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Bar Chart */}
            <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Skill Level Comparison
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 mb-4">
                Side-by-side comparison across all required competencies
              </p>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={barData}
                    margin={{ top: 10, right: 12, left: -16, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="skill"
                      tick={{ fontSize: 11, fill: '#475569' }}
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                      height={50}
                    />
                    <YAxis
                      domain={[0, 3]}
                      ticks={[0, 1, 2, 3]}
                      tick={{ fontSize: 11, fill: '#475569' }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="Current" name="Your Level" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                    <Bar
                      dataKey="Required"
                      name="Target Level"
                      fill="#94A3B8"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* Status Distribution + Category Breakdown + Next Steps */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Skill Status Distribution
              </h3>
              <div className="h-56 w-full mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={3}
                    >
                      {statusDistribution.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Competency Grouping
              </h3>
              <div className="space-y-3 text-xs">
                <div>
                  <p className="font-semibold text-emerald-700 mb-1">
                    Matched &amp; Strong ({analysis.matchedSkills.length})
                  </p>
                  <p className="text-slate-600">
                    {analysis.matchedSkills.length > 0
                      ? analysis.matchedSkills.join(', ')
                      : 'None yet'}
                  </p>
                  {analysis.strongSkills.length > 0 && (
                    <p className="text-slate-500 mt-1">
                      Strongest: {analysis.strongSkills.join(', ')}
                    </p>
                  )}
                </div>
                <div className="pt-3 border-t border-slate-100">
                  <p className="font-semibold text-amber-700 mb-1">
                    Needs Improvement ({analysis.weakSkills.length})
                  </p>
                  <p className="text-slate-600">
                    {analysis.weakSkills.length > 0 ? analysis.weakSkills.join(', ') : 'None'}
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100">
                  <p className="font-semibold text-red-700 mb-1">
                    Missing Skills ({analysis.missingSkills.length})
                  </p>
                  <p className="text-slate-600">
                    {analysis.missingSkills.length > 0 ? analysis.missingSkills.join(', ') : 'None'}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Recommended Next Steps
                </h3>
                <Sparkles className="w-4 h-4 text-indigo-600" />
              </div>
              <ul className="space-y-2.5 text-xs text-slate-600 leading-relaxed">
                {analysis.recommendedNextSteps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono font-semibold text-indigo-700 shrink-0">
                      0{idx + 1}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Detailed Skill Comparison Table */}
          <section className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  Detailed Skill Gap Matrix
                </h3>
                <p className="text-xs text-slate-500">
                  Comparison across all {analysis.totalRequiredSkills} required skills for{' '}
                  {analysis.careerTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={handleGenerateLearningPlan}
                disabled={generatingPlan}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{generatingPlan ? 'Generating...' : 'Generate Learning Plan'}</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-6">Skill</th>
                    <th className="py-3 px-4">Current Level</th>
                    <th className="py-3 px-4">Required Level</th>
                    <th className="py-3 px-4">Weight</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-6 text-right">Priority</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {analysis.skillComparison.map((row) => (
                    <tr key={row.skill} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-6 font-medium text-slate-900">{row.skill}</td>
                      <td className="py-3.5 px-4 text-slate-600">{row.currentLevel}</td>
                      <td className="py-3.5 px-4 text-slate-800 font-medium">
                        {row.requiredLevel}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-500 tabular-nums">
                        {row.weight}%
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                            row.status === 'Matched'
                              ? 'text-emerald-700'
                              : row.status === 'Needs Improvement'
                                ? 'text-amber-700'
                                : 'text-red-700'
                          }`}
                        >
                          {row.status === 'Matched' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          ) : row.status === 'Needs Improvement' ? (
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 shrink-0" />
                          )}
                          <span>{row.status}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <span
                          className={`text-xs font-semibold ${
                            row.priority === 'High'
                              ? 'text-red-700'
                              : row.priority === 'Medium'
                                ? 'text-amber-700'
                                : 'text-slate-500'
                          }`}
                        >
                          {row.priority}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
