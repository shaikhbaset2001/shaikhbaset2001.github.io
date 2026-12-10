import React from 'react';
import type { AuthorData, HomeSection } from '../types/site';

interface LanguagesBlockProps {
  section: HomeSection;
  author: AuthorData;
}

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export const LanguagesBlock: React.FC<LanguagesBlockProps> = ({ section, author }) => {
  const languages = author.languages ?? [];
  if (languages.length === 0) return null;

  const title = section.content?.title ?? 'Languages';

  return (
    <section id="languages" className="mx-auto max-w-4xl px-4 sm:px-6">
      <h2 className="mb-10 text-center text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
        {title}
      </h2>

      <div className="flex flex-wrap items-center justify-center gap-10 sm:gap-14">
        {languages.map((lang) => {
          const pct = Math.max(0, Math.min(100, Number(lang.percent) || 0));
          const dashOffset = CIRCUMFERENCE * (1 - pct / 100);

          return (
            <div key={lang.name} className="flex flex-col items-center">
              <div className="relative flex h-28 w-28 items-center justify-center">
                <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                  <circle
                    cx="50"
                    cy="50"
                    r={RADIUS}
                    fill="transparent"
                    stroke="currentColor"
                    strokeWidth="7"
                    className="text-slate-200 dark:text-slate-700/80"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={RADIUS}
                    fill="transparent"
                    stroke="currentColor"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={CIRCUMFERENCE}
                    strokeDashoffset={dashOffset}
                    className="text-blue-600 transition-all duration-500 dark:text-blue-400"
                  />
                </svg>
                <span className="absolute text-lg font-bold text-slate-900 dark:text-white">
                  {pct}%
                </span>
              </div>
              <span className="mt-3 text-base font-medium text-slate-800 dark:text-slate-200">
                {lang.name}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
};
