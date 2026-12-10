import React from 'react';
import { Briefcase, Download, GraduationCap } from 'lucide-react';
import type { AuthorData, HomeSection } from '../types/site';
import { formatHugoDate, normalizeUrl, renderMarkdown } from '../utils/format';

interface ExperienceBlockProps {
  section: HomeSection;
  author: AuthorData;
}

export const ExperienceBlock: React.FC<ExperienceBlockProps> = ({ section, author }) => {
  const dateFormat = section.design?.date_format ?? 'January 2006';
  const isEducationFirst = section.design?.is_education_first ?? false;
  const work = author.work ?? [];
  const education = author.education ?? [];

  const experienceCol = (
    <div>
      <h2 className="mb-8 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Experience
      </h2>
      <ol className="relative ms-3.5 border-s border-slate-200 dark:border-slate-700">
        {work.map((item, idx) => {
          const summaryHtml = renderMarkdown(item.summary);
          const start = formatHugoDate(item.date_start, dateFormat);
          const end = item.date_end ? formatHugoDate(item.date_end, dateFormat) : 'Present';
          return (
            <li key={`${item.position}-${idx}`} className="mb-10 ms-7 last:mb-0">
              <span className="absolute -start-4 flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600 ring-8 ring-white dark:bg-blue-900/50 dark:text-blue-300 dark:ring-slate-900">
                <Briefcase className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="text-base font-bold leading-snug text-slate-900 dark:text-white">
                {item.position}
              </h3>
              <p className="mt-0.5 text-sm font-medium text-slate-600 dark:text-slate-400">
                {item.company_url ? (
                  <a
                    href={item.company_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    {item.company_name}
                  </a>
                ) : (
                  item.company_name
                )}
              </p>
              <time className="mt-0.5 block text-xs font-normal text-slate-500 dark:text-slate-400">
                {start} – {end}
              </time>
              {summaryHtml && (
                <div
                  className="prose prose-sm prose-slate dark:prose-invert mt-2.5 max-w-none text-slate-600 dark:text-slate-300 prose-ul:my-1.5 prose-li:my-0.5 prose-p:my-1.5"
                  dangerouslySetInnerHTML={{ __html: summaryHtml }}
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );

  const educationCol = (
    <div>
      <h2 className="mb-8 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
        Education
      </h2>
      <ol className="relative ms-3.5 border-s border-slate-200 dark:border-slate-700">
        {education.map((item, idx) => {
          const summaryHtml = renderMarkdown(item.summary);
          const start = formatHugoDate(item.date_start, dateFormat);
          const end = item.date_end ? formatHugoDate(item.date_end, dateFormat) : 'Present';
          return (
            <li key={`${item.area}-${idx}`} className="mb-10 ms-7 last:mb-0">
              <span className="absolute -start-4 flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600 ring-8 ring-white dark:bg-blue-900/50 dark:text-blue-300 dark:ring-slate-900">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
              </span>
              <h3 className="text-base font-bold leading-snug text-slate-900 dark:text-white">
                {item.area}
              </h3>
              <p className="mt-0.5 text-sm font-medium text-slate-600 dark:text-slate-400">
                {item.institution}
              </p>
              <time className="mt-0.5 block text-xs font-normal text-slate-500 dark:text-slate-400">
                {start} – {end}
              </time>
              {summaryHtml && (
                <div
                  className="prose prose-sm prose-slate dark:prose-invert mt-2.5 max-w-none text-slate-600 dark:text-slate-300 prose-ul:my-1.5 prose-li:my-0.5 prose-p:my-1.5"
                  dangerouslySetInnerHTML={{ __html: summaryHtml }}
                />
              )}
              {item.button && (
                <a
                  href={normalizeUrl(item.button.url)}
                  target={item.button.url.startsWith('http') ? '_blank' : undefined}
                  rel={item.button.url.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="mt-3 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-800 shadow-xs transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <Download className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                  <span>{item.button.text}</span>
                </a>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );

  return (
    <section id="experience" className="mx-auto max-w-4xl px-4 sm:px-6">
      <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
        {isEducationFirst ? (
          <>
            {educationCol}
            {experienceCol}
          </>
        ) : (
          <>
            {experienceCol}
            {educationCol}
          </>
        )}
      </div>
    </section>
  );
};
