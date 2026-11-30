import React, { useEffect, useState } from 'react';
import { CheckCircle2, Plus, Save, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { api } from '../services/api';
import { CareerRole, SkillEntry, SkillLevel } from '../types';

const SKILL_LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export function ProfilePage() {
  const { setUser } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [education, setEducation] = useState('');
  const [college, setCollege] = useState('');
  const [targetJobRole, setTargetJobRole] = useState('');
  const [skills, setSkills] = useState<SkillEntry[]>([]);
  const [careers, setCareers] = useState<CareerRole[]>([]);

  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState<SkillLevel>('Intermediate');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([api.profile.get(), api.careers.list()])
      .then(([profileRes, careersRes]) => {
        if (!active) return;
        const p = profileRes.profile;
        setName(p.name);
        setEmail(p.email);
        setEducation(p.education);
        setCollege(p.college);
        setTargetJobRole(p.targetJobRole);
        setSkills(p.skills || []);
        setCareers(careersRes.careers);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load profile.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    if (skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setNewSkillName('');
      return;
    }
    setSkills((prev) => [...prev, { name: trimmed, level: newSkillLevel }]);
    setNewSkillName('');
    setSavedNotice('');
  };

  const handleUpdateSkillLevel = (index: number, level: SkillLevel) => {
    setSkills((prev) => prev.map((s, idx) => (idx === index ? { ...s, level } : s)));
    setSavedNotice('');
  };

  const handleRemoveSkill = (index: number) => {
    setSkills((prev) => prev.filter((_, idx) => idx !== index));
    setSavedNotice('');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSavedNotice('');

    if (name.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSaving(true);
    try {
      const res = await api.profile.update({
        name: name.trim(),
        email: email.trim(),
        education: education.trim(),
        college: college.trim(),
        targetJobRole: targetJobRole.trim(),
        skills,
      });
      setUser(res.profile);
      setSavedNotice(res.message || 'Profile saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      {loading ? (
        <div className="space-y-6 animate-pulse">
          <div className="h-64 bg-white border border-slate-200 rounded-2xl" />
          <div className="h-48 bg-white border border-slate-200 rounded-2xl" />
        </div>
      ) : (
        <div className="max-w-4xl space-y-6">
          <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
            <p className="text-xs font-medium text-indigo-700">Student Account Settings</p>
            <h2 className="font-display text-2xl font-bold text-slate-900 mt-1">
              Academic Profile &amp; Skill Inventory
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Keep your education, target role, and personal skill list up to date. Saved changes
              persist in the backend database across sessions.
            </p>
          </section>

          {error && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {savedNotice && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{savedNotice}</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-6">
            <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Personal &amp; Academic Details
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="prof-name" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <div>
                  <label htmlFor="prof-email" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <div>
                  <label htmlFor="prof-edu" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Education / Degree
                  </label>
                  <input
                    id="prof-edu"
                    type="text"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    placeholder="B.Tech in Computer Science"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <div>
                  <label htmlFor="prof-college" className="block text-sm font-medium text-slate-700 mb-1.5">
                    College / University
                  </label>
                  <input
                    id="prof-college"
                    type="text"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="Institute of Technology"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="prof-role" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Target Job Role
                  </label>
                  <select
                    id="prof-role"
                    value={targetJobRole}
                    onChange={(e) => setTargetJobRole(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600"
                  >
                    {careers.map((role) => (
                      <option key={role.id} value={role.title}>
                        {role.title} ({role.category})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* Skill Inventory Editor */}
            <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">
                    Saved Skill List ({skills.length})
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Used for career recommendations and the &ldquo;My Profile&rdquo; mode in Analyze
                    Skills
                  </p>
                </div>
              </div>

              {skills.length > 0 ? (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {skills.map((skill, idx) => (
                    <div
                      key={`${skill.name}-${idx}`}
                      className="px-4 py-3 flex items-center justify-between gap-4 bg-white"
                    >
                      <span className="text-sm font-medium text-slate-900">{skill.name}</span>
                      <div className="flex items-center gap-2.5">
                        <select
                          aria-label={`Skill level for ${skill.name}`}
                          value={skill.level}
                          onChange={(e) =>
                            handleUpdateSkillLevel(idx, e.target.value as SkillLevel)
                          }
                          className="px-3 py-1.5 text-xs font-medium bg-slate-50 border border-slate-200 rounded-lg text-slate-700"
                        >
                          {SKILL_LEVELS.map((lvl) => (
                            <option key={lvl} value={lvl}>
                              {lvl}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(idx)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          aria-label={`Remove ${skill.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 border border-dashed border-slate-200 rounded-xl text-center text-xs text-slate-500">
                  Your profile has no saved skills yet. Add skills below.
                </div>
              )}

              <div className="flex flex-wrap sm:flex-nowrap gap-2.5 pt-2">
                <input
                  type="text"
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill(e);
                    }
                  }}
                  placeholder="Add new skill (e.g., TypeScript, SQL, Figma)"
                  className="flex-1 min-w-[200px] px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600"
                />
                <select
                  value={newSkillLevel}
                  onChange={(e) => setNewSkillLevel(e.target.value as SkillLevel)}
                  className="px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600"
                >
                  {SKILL_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Skill</span>
                </button>
              </div>
            </section>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-gradient-to-r from-slate-900 via-indigo-900 to-violet-700 hover:opacity-95 rounded-xl transition-opacity disabled:opacity-60 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving Changes...' : 'Save Profile'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
