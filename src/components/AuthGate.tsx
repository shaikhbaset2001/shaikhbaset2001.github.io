import React, { useState } from 'react';
import { Eye, EyeOff, Globe, Lock, Moon, ShieldCheck, Sun } from 'lucide-react';
import { loginAdmin, setupInitialPassword } from '../lib/api';
import type { LangMode, ThemeMode } from '../types/lifeos';

interface AuthGateProps {
  setupRequired: boolean;
  envPasswordConfigured: boolean;
  lang: LangMode;
  theme: ThemeMode;
  onToggleLang: () => void;
  onToggleTheme: () => void;
  onAuthenticated: () => void;
  onOpenPublic: () => void;
}

export const AuthGate: React.FC<AuthGateProps> = ({
  setupRequired,
  envPasswordConfigured,
  lang,
  theme,
  onToggleLang,
  onToggleTheme,
  onAuthenticated,
  onOpenPublic,
}) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (setupRequired) {
      if (password.trim().length < 6) {
        setError(
          lang === 'bn'
            ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।'
            : 'Password must be at least 6 characters.',
        );
        return;
      }
      if (password !== confirmPassword) {
        setError(lang === 'bn' ? 'দুটি পাসওয়ার্ড মেলেনি।' : 'Passwords do not match.');
        return;
      }
      setLoading(true);
      try {
        const res = await setupInitialPassword(password);
        if (!res.ok) {
          setError(res.error || 'Setup failed');
        } else {
          onAuthenticated();
        }
      } catch {
        setError(lang === 'bn' ? 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।' : 'Failed to reach server.');
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    try {
      const res = await loginAdmin(password);
      if (!res.ok) {
        setError(
          res.error ||
            (lang === 'bn' ? 'পাসওয়ার্ড সঠিক নয়।' : 'Invalid password.'),
        );
      } else {
        onAuthenticated();
      }
    } catch {
      setError(lang === 'bn' ? 'সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।' : 'Failed to reach server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-slate-50 px-4 py-8 dark:bg-slate-900">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          LifeOS Command
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenPublic}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{lang === 'bn' ? 'পাবলিক পেজ' : 'Public Page'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleLang}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {lang === 'bn' ? 'EN' : 'বাংলা'}
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <main className="mx-auto my-8 w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-950">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-400">
            {setupRequired ? <ShieldCheck className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">
              {setupRequired
                ? lang === 'bn'
                  ? 'প্রথমবার অ্যাডমিন পাসওয়ার্ড সেটআপ'
                  : 'First-Run Admin Setup'
                : lang === 'bn'
                  ? 'পার্সোনাল কমান্ড সেন্টারে প্রবেশ'
                  : 'Sign In to Command Center'}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {setupRequired
                ? lang === 'bn'
                  ? 'আপনার ড্যাশবোর্ড সুরক্ষিত রাখতে প্রাথমিক পাসওয়ার্ড নির্ধারণ করুন।'
                  : 'Claim your initial admin password before accessing the workspace.'
                : envPasswordConfigured
                  ? lang === 'bn'
                    ? 'আপনার ADMIN_PASSWORD দিয়ে প্রবেশ করুন।'
                    : 'Enter your configured admin password.'
                  : lang === 'bn'
                    ? 'আপনার নির্ধারিত অ্যাডমিন পাসওয়ার্ড দিন।'
                    : 'Enter your session admin password.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {lang === 'bn' ? 'পাসওয়ার্ড (Password)' : 'Password'}
            </label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={lang === 'bn' ? 'কমপক্ষে ৬ অক্ষর লিখুন' : 'Enter password'}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                aria-label="Toggle password visibility"
                className="absolute inset-y-0 right-2.5 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {setupRequired && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {lang === 'bn' ? 'পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm Password'}
              </label>
              <input
                type={showPass ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={lang === 'bn' ? 'পুনরায় পাসওয়ার্ড দিন' : 'Re-enter password'}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-60 dark:bg-teal-600 dark:hover:bg-teal-500 cursor-pointer"
          >
            {loading
              ? lang === 'bn'
                ? 'যাচাই হচ্ছে...'
                : 'Verifying...'
              : setupRequired
                ? lang === 'bn'
                  ? 'পাসওয়ার্ড সেট করুন ও প্রবেশ করুন'
                  : 'Set Password & Enter'
                : lang === 'bn'
                  ? 'প্রবেশ করুন'
                  : 'Sign In'}
          </button>
        </form>

        {!envPasswordConfigured && (
          <p className="mt-5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            {lang === 'bn'
              ? 'নোট: স্থায়ী নিরাপত্তার জন্য Vercel বা Settings -> Secrets-এ ADMIN_PASSWORD সেট করুন।'
              : 'Note: For persistent production protection, set ADMIN_PASSWORD in Vercel or Environment Secrets.'}
          </p>
        )}
      </main>

      <div className="mx-auto w-full max-w-md text-center text-xs text-slate-500 dark:text-slate-400">
        {lang === 'bn'
          ? 'Google Sheets + Drive + Apps Script Proxy দ্বারা চালিত'
          : 'Powered by Google Sheets, Drive & Apps Script Proxy'}
      </div>
    </div>
  );
};
