import React, { useEffect, useState } from 'react';
import { ArrowRight, KeyRound, Mail, Sparkles } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      navigate(redirectTo, { replace: true });
    }
  }, [user, navigate, redirectTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setEmail('demo@skillbridge.ai');
    setPassword('Demo123!');
    setSubmitting(true);
    try {
      await login('demo@skillbridge.ai', 'Demo123!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between p-6">
      <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
        <Link to="/">
          <BrandMark />
        </Link>
        <Link to="/register" className="text-sm font-medium text-indigo-700 hover:text-indigo-900">
          Create an account
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto my-10 bg-white border border-slate-200 rounded-2xl p-8">
        <h1 className="font-display text-2xl font-bold text-slate-900">Sign in to SkillBridge AI</h1>
        <p className="text-sm text-slate-600 mt-1.5">
          Access your skill gap analyses, learning roadmap, and readiness tracker.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 mb-1.5">
              Email address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-slate-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-gradient-to-r from-slate-900 via-indigo-900 to-violet-700 hover:opacity-95 rounded-xl transition-opacity disabled:opacity-60 cursor-pointer"
          >
            <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
            <span>Quick Demonstration Account</span>
            <span className="font-mono">demo@skillbridge.ai</span>
          </div>
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-indigo-900 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors disabled:opacity-60 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-indigo-700" />
            <span>One-Click Demo Login (Demo123!)</span>
          </button>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          New to SkillBridge AI?{' '}
          <Link to="/register" className="font-semibold text-indigo-700 hover:underline">
            Register now
          </Link>
        </p>
      </div>

      <p className="text-center text-xs text-slate-500">
        SkillBridge AI · Persistent JSON authentication with scrypt password hashing
      </p>
    </div>
  );
}
