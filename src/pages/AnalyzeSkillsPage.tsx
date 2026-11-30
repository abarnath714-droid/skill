import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { api } from '../services/api';
import { CareerRole, DemoResumeProfile, SkillEntry, SkillLevel } from '../types';

type InputSourceMode = 'demo' | 'pdf' | 'profile';

const SKILL_LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export function AnalyzeSkillsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [demoResumes, setDemoResumes] = useState<DemoResumeProfile[]>([]);
  const [careers, setCareers] = useState<CareerRole[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [sourceMode, setSourceMode] = useState<InputSourceMode>('demo');
  const [selectedDemoId, setSelectedDemoId] = useState<string>('');
  const [selectedCareerId, setSelectedCareerId] = useState<string>(
    searchParams.get('role') || 'frontend-developer'
  );

  // Active working skill list that can be inspected or adjusted before running analysis
  const [activeSkills, setActiveSkills] = useState<SkillEntry[]>([]);
  const [sourceLabel, setSourceLabel] = useState<string>('');

  // PDF upload state
  const [pdfUploading, setPdfUploading] = useState(false);
  const [pdfMessage, setPdfMessage] = useState('');
  const [pdfError, setPdfError] = useState('');
  const [pdfSnippet, setPdfSnippet] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');

  // Quick manual skill add inside analyzer
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState<SkillLevel>('Intermediate');

  const [runningAnalysis, setRunningAnalysis] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([api.resumes.getDemoProfiles(), api.careers.list()])
      .then(([resumeRes, careerRes]) => {
        if (!active) return;
        setDemoResumes(resumeRes.resumes);
        setCareers(careerRes.careers);

        if (resumeRes.resumes.length > 0) {
          const first = resumeRes.resumes[0];
          setSelectedDemoId(first.id);
          setActiveSkills(first.skills);
          setSourceLabel(first.title);
        }

        const paramRole = searchParams.get('role');
        if (paramRole && careerRes.careers.some((c) => c.id === paramRole)) {
          setSelectedCareerId(paramRole);
        } else if (careerRes.careers.length > 0) {
          setSelectedCareerId(careerRes.careers[0].id);
        }
      })
      .catch((err) => {
        if (active) {
          setSubmitError(err instanceof Error ? err.message : 'Failed to load catalog data.');
        }
      })
      .finally(() => {
        if (active) setLoadingData(false);
      });

    return () => {
      active = false;
    };
  }, [searchParams]);

  const handleSelectMode = (mode: InputSourceMode) => {
    setSourceMode(mode);
    setSubmitError('');
    if (mode === 'demo') {
      const found = demoResumes.find((d) => d.id === selectedDemoId) || demoResumes[0];
      if (found) {
        setSelectedDemoId(found.id);
        setActiveSkills([...found.skills]);
        setSourceLabel(found.title);
      }
    } else if (mode === 'profile' && user) {
      setActiveSkills([...user.skills]);
      setSourceLabel(`${user.name}'s Saved Profile`);
    } else if (mode === 'pdf') {
      setPdfError('');
      if (uploadedFileName) {
        setSourceLabel(`PDF: ${uploadedFileName}`);
      } else {
        setActiveSkills([]);
        setSourceLabel('Uploaded Resume PDF');
      }
    }
  };

  const handleSelectDemo = (demo: DemoResumeProfile) => {
    setSelectedDemoId(demo.id);
    setActiveSkills([...demo.skills]);
    setSourceLabel(demo.title);
    setSubmitError('');
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPdfUploading(true);
    setPdfError('');
    setPdfMessage('');
    setPdfSnippet('');
    setUploadedFileName(file.name);

    try {
      const result = await api.resumes.parsePdf(file);
      setActiveSkills(result.detectedSkills);
      setSourceLabel(`PDF: ${file.name}`);
      setPdfMessage(result.message);
      setPdfSnippet(result.extractedTextSnippet);
    } catch (err) {
      setPdfError(
        err instanceof Error
          ? err.message
          : 'Could not extract skills from this PDF. Please select a Demo Resume Profile instead.'
      );
      setActiveSkills([]);
    } finally {
      setPdfUploading(false);
    }
  };

  const handleSkillLevelChange = (index: number, level: SkillLevel) => {
    setActiveSkills((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, level } : item))
    );
  };

  const handleRemoveSkill = (index: number) => {
    setActiveSkills((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleAddCustomSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    if (activeSkills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setNewSkillName('');
      return;
    }
    setActiveSkills((prev) => [...prev, { name: trimmed, level: newSkillLevel }]);
    setNewSkillName('');
  };

  const handleRunAnalysis = async () => {
    setSubmitError('');
    if (!selectedCareerId) {
      setSubmitError('Please select a target job role.');
      return;
    }
    if (activeSkills.length === 0) {
      setSubmitError(
        'Please select a Demo Resume Profile, upload a valid PDF, or add at least one skill before running analysis.'
      );
      return;
    }

    setRunningAnalysis(true);
    try {
      const res = await api.analysis.run({
        careerId: selectedCareerId,
        demoResumeId: sourceMode === 'demo' ? selectedDemoId : undefined,
        skills: activeSkills,
        sourceType: sourceMode,
        sourceLabel: sourceLabel || 'Custom Skill Set',
      });
      navigate(`/results/${res.analysis.id}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Skill analysis failed.');
    } finally {
      setRunningAnalysis(false);
    }
  };

  const selectedCareer = careers.find((c) => c.id === selectedCareerId);

  return (
    <DashboardLayout>
      {loadingData ? (
        <div className="space-y-6 animate-pulse">
          <div className="h-24 bg-white border border-slate-200 rounded-2xl" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 h-96 bg-white border border-slate-200 rounded-2xl" />
            <div className="lg:col-span-5 h-96 bg-white border border-slate-200 rounded-2xl" />
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Header Banner */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6">
            <p className="text-xs font-medium text-indigo-700">
              Simulated AI Engine · Weighted Role Comparison
            </p>
            <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
              Analyze Your Resume &amp; Skill Gaps
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              Choose a student demo profile, upload a resume PDF for keyword extraction, or use your
              saved profile skills, then compare against any target career role.
            </p>
          </section>

          {submitError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-center gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Step 1: Resume / Skill Input */}
            <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    01. Resume or Skill Source
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Select how you want to supply your current skills
                  </p>
                </div>

                {/* Segmented Source Control */}
                <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSelectMode('demo')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      sourceMode === 'demo'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Demo Profiles
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectMode('pdf')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      sourceMode === 'pdf'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Upload PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectMode('profile')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      sourceMode === 'profile'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    My Profile
                  </button>
                </div>
              </div>

              {/* Mode: Demo Profiles */}
              {sourceMode === 'demo' && (
                <div className="space-y-3">
                  {demoResumes.map((demo) => {
                    const isSelected = selectedDemoId === demo.id;
                    return (
                      <button
                        key={demo.id}
                        type="button"
                        onClick={() => handleSelectDemo(demo)}
                        className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/50'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-display font-semibold text-slate-900 text-sm">
                              {demo.title}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">{demo.subtitle}</p>
                          </div>
                          <span className="font-mono text-xs text-indigo-700 font-semibold shrink-0 tabular-nums">
                            {demo.skills.length} skills
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-2 leading-relaxed">{demo.summary}</p>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Mode: PDF Upload */}
              {sourceMode === 'pdf' && (
                <div className="space-y-4">
                  <label className="block border-2 border-dashed border-slate-300 hover:border-indigo-500 rounded-xl p-6 text-center cursor-pointer transition-colors bg-slate-50/60">
                    <input
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={handlePdfUpload}
                      className="hidden"
                    />
                    <Upload className="w-7 h-7 text-indigo-600 mx-auto mb-2.5" />
                    <p className="text-sm font-semibold text-slate-900">
                      {pdfUploading
                        ? 'Extracting text & detecting skills...'
                        : uploadedFileName
                          ? `Uploaded: ${uploadedFileName} (click to replace)`
                          : 'Click to upload a PDF resume (max 5 MB)'}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Text-based PDFs are parsed on the server using keyword &amp; proficiency
                      matching
                    </p>
                  </label>

                  {pdfMessage && (
                    <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 space-y-2">
                      <div className="flex items-center gap-2 font-semibold">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{pdfMessage}</span>
                      </div>
                      {pdfSnippet && (
                        <p className="text-emerald-700/90 italic line-clamp-2">
                          Preview: &ldquo;{pdfSnippet}...&rdquo;
                        </p>
                      )}
                    </div>
                  )}

                  {pdfError && (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-3">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                        <span>{pdfError}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSelectMode('demo')}
                        className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg cursor-pointer"
                      >
                        Switch to Demo Resume Profiles
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Mode: Saved Profile */}
              {sourceMode === 'profile' && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                  <UserCheck className="w-5 h-5 text-indigo-700 shrink-0" />
                  <div className="text-xs text-slate-700">
                    Loaded <span className="font-semibold">{user?.skills.length ?? 0}</span> skills
                    from <span className="font-semibold">{user?.name}&rsquo;s</span> saved profile.
                    You can also edit your permanent skill list on the Profile page.
                  </div>
                </div>
              )}

              {/* Active Skills Preview & Adjustment */}
              <div className="pt-5 border-t border-slate-200">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-slate-900">
                    Identified Skills ({activeSkills.length})
                  </h4>
                  <span className="text-xs text-slate-500">Adjust levels or add missing skills</span>
                </div>

                {activeSkills.length > 0 ? (
                  <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden mb-4">
                    {activeSkills.map((skill, index) => (
                      <div
                        key={`${skill.name}-${index}`}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-3 bg-white text-sm"
                      >
                        <span className="font-medium text-slate-900 truncate">{skill.name}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            aria-label={`Level for ${skill.name}`}
                            value={skill.level}
                            onChange={(e) =>
                              handleSkillLevelChange(index, e.target.value as SkillLevel)
                            }
                            className="text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                          >
                            {SKILL_LEVELS.map((lvl) => (
                              <option key={lvl} value={lvl}>
                                {lvl}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(index)}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                            aria-label={`Remove ${skill.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-500 mb-4">
                    No skills selected yet. Upload a PDF, add skills below, or pick a Demo Profile.
                  </div>
                )}

                <form onSubmit={handleAddCustomSkill} className="flex flex-wrap sm:flex-nowrap gap-2">
                  <input
                    type="text"
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    placeholder="Add a skill (e.g., React, Docker, SQL)"
                    className="flex-1 min-w-[180px] px-3.5 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                  <select
                    value={newSkillLevel}
                    onChange={(e) => setNewSkillLevel(e.target.value as SkillLevel)}
                    className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    {SKILL_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </form>
              </div>
            </section>

            {/* Step 2: Target Job Role Selection */}
            <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  02. Target Career Role
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select the role benchmark to evaluate your skills against
                </p>
              </div>

              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {careers.map((role) => {
                  const isSelected = selectedCareerId === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setSelectedCareerId(role.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/50'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display font-semibold text-sm text-slate-900">
                          {role.title}
                        </p>
                        <span className="text-xs text-slate-500 font-mono tabular-nums">
                          {role.requiredSkills.length} reqs
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">{role.category}</p>
                    </button>
                  );
                })}
              </div>

              {selectedCareer && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                    <FileText className="w-3.5 h-3.5 text-indigo-700" />
                    <span>{selectedCareer.title} Requirements</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {selectedCareer.description}
                  </p>
                  <p className="text-xs text-slate-500 pt-1">
                    {selectedCareer.requiredSkills
                      .map((r) => `${r.name} (${r.requiredLevel})`)
                      .join(' · ')}
                  </p>
                </div>
              )}

              <button
                type="button"
                disabled={runningAnalysis || activeSkills.length === 0}
                onClick={handleRunAnalysis}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-gradient-to-r from-slate-900 via-indigo-900 to-violet-700 hover:opacity-95 rounded-xl transition-opacity disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {runningAnalysis ? 'Running Skill Gap Analysis...' : 'Start Skill Analysis'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </section>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
