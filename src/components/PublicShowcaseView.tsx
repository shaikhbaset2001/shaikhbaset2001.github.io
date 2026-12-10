'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, Mail, Moon, Sun } from 'lucide-react';
import { marked } from 'marked';
import type { LangMode, ThemeMode, WritingItem } from '@/types/lifeos';

interface PublicShowcaseViewProps {
  initialProfile: Record<string, string>;
  initialWritings: WritingItem[];
  configured: boolean;
}

function safeMarkdownToHtml(md: string): string {
  const html = marked.parse(md || '', { async: false }) as string;
  return html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
}

function isSafeHttpUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export const PublicShowcaseView: React.FC<PublicShowcaseViewProps> = ({
  initialProfile,
  initialWritings,
  configured,
}) => {
  const [lang, setLang] = useState<LangMode>('bn');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [selectedArticle, setSelectedArticle] = useState<WritingItem | null>(null);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('lifeos-lang');
      if (savedLang === 'en' || savedLang === 'bn') setLang(savedLang);
      if (document.documentElement.classList.contains('dark')) {
        setTheme('dark');
      }
    } catch {
      // ignore storage access errors
    }
  }, []);

  const toggleTheme = () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (next === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    try {
      localStorage.setItem('lifeos-theme', next);
    } catch {
      // ignore
    }
  };

  const toggleLang = () => {
    const next: LangMode = lang === 'bn' ? 'en' : 'bn';
    setLang(next);
    try {
      localStorage.setItem('lifeos-lang', next);
    } catch {
      // ignore
    }
  };

  const profile = initialProfile || {};
  const writings = initialWritings || [];

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <header className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-teal-700 dark:text-slate-300 dark:hover:text-teal-400"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{lang === 'bn' ? 'কমান্ড সেন্টারে ফিরুন' : 'Back to Dashboard'}</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLang}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              {lang === 'bn' ? 'EN' : 'বাংলা'}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-12">
        <div className="space-y-12">
          {/* Profile Section */}
          <section className="flex flex-col gap-6 sm:flex-row sm:items-center">
            {isSafeHttpUrl(profile.avatar_url) && (
              <img
                src={profile.avatar_url}
                alt={profile.full_name || 'Profile'}
                referrerPolicy="no-referrer"
                className="h-24 w-24 rounded-2xl border border-slate-200 object-cover dark:border-slate-800"
              />
            )}
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {profile.full_name ||
                  (lang === 'bn'
                    ? 'পাবলিক প্রোফাইল এখনো সেট করা হয়নি'
                    : 'Public Profile Not Configured')}
              </h1>
              {profile.headline && (
                <p className="mt-1 text-base font-medium text-teal-700 dark:text-teal-400">
                  {profile.headline}
                </p>
              )}
              {profile.bio ? (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {profile.bio}
                </p>
              ) : (
                !configured && (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'bn'
                      ? 'ড্যাশবোর্ডে Apps Script যুক্ত করে Public Profile সংরক্ষণ করলেই এখানে প্রদর্শিত হবে।'
                      : 'Connect Google Apps Script and save your Public Profile in the dashboard to populate this showcase.'}
                  </p>
                )
              )}
              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
                {profile.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex items-center gap-1 hover:text-teal-700 dark:hover:text-teal-400"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>{profile.email}</span>
                  </a>
                )}
                {isSafeHttpUrl(profile.website_url) && (
                  <a
                    href={profile.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-teal-700 dark:hover:text-teal-400"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>{profile.website_url}</span>
                  </a>
                )}
              </div>
            </div>
          </section>

          {/* Articles Section */}
          <section className="border-t border-slate-200 pt-10 dark:border-slate-800">
            {selectedArticle ? (
              <article className="space-y-4">
                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  className="text-xs font-medium text-teal-700 hover:underline dark:text-teal-400 cursor-pointer"
                >
                  ← {lang === 'bn' ? 'সকল লেখায় ফিরুন' : 'All Writings'}
                </button>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {selectedArticle.title}
                </h2>
                {selectedArticle.subtitle && (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {selectedArticle.subtitle}
                  </p>
                )}
                <div
                  className="prose prose-slate dark:prose-invert max-w-none pt-4"
                  dangerouslySetInnerHTML={{
                    __html: safeMarkdownToHtml(selectedArticle.content_md),
                  }}
                />
              </article>
            ) : (
              <div>
                <h2 className="mb-6 text-xl font-bold text-slate-900 dark:text-white">
                  {lang === 'bn' ? 'প্রকাশিত লেখাসমূহ' : 'Published Writings'}
                </h2>
                {writings.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {lang === 'bn'
                      ? 'এখনো কোনো পাবলিক লেখা প্রকাশ করা হয়নি।'
                      : 'No published writings yet.'}
                  </p>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {writings.map((wr) => (
                      <div key={wr.id} className="py-5">
                        <button
                          type="button"
                          onClick={() => setSelectedArticle(wr)}
                          className="text-left cursor-pointer"
                        >
                          <h3 className="text-lg font-bold text-slate-900 hover:text-teal-700 dark:text-white dark:hover:text-teal-400">
                            {wr.title}
                          </h3>
                          {wr.subtitle && (
                            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                              {wr.subtitle}
                            </p>
                          )}
                          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                            {wr.category || 'Essay'}
                            {wr.published_at ? ` · ${wr.published_at.slice(0, 10)}` : ''}
                          </p>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};
