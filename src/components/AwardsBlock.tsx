import React from 'react';
import { ExternalLink } from 'lucide-react';
import type { AuthorData, HomeSection } from '../types/site';
import { formatHugoDate, renderMarkdown } from '../utils/format';
import { HugoIcon } from './Icons';

interface AwardsBlockProps {
  section: HomeSection;
  author: AuthorData;
  dateFormat?: string;
}

export const AwardsBlock: React.FC<AwardsBlockProps> = ({
  section,
  author,
  dateFormat = 'Jan 2, 2006',
}) => {
  const awards = author.awards ?? [];
  if (awards.length === 0) return null;

  const title = section.content?.title ?? 'Awards';

  return (
    <section id="awards" className="mx-auto max-w-4xl px-4 sm:px-6">
      <h2 className="mb-10 text-center text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
        {title}
      </h2>

      <div className="space-y-5">
        {awards.map((award, idx) => {
          const summaryHtml = renderMarkdown(award.summary);
          const formattedDate = formatHugoDate(award.date, dateFormat);

          return (
            <article
              key={`${award.title}-${idx}`}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md dark:border-slate-700/80 dark:bg-slate-800/40"
            >
              <div className="flex items-start gap-4">
                {award.icon && (
                  <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-50 p-2 ring-1 ring-slate-200/70 dark:bg-slate-800 dark:ring-slate-700">
                    <HugoIcon name={award.icon} className="h-7 w-7" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {award.url ? (
                      <a
                        href={award.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                      >
                        <span>{award.title}</span>
                      </a>
                    ) : (
                      award.title
                    )}
                  </h3>

                  <div className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {award.awarder}
                    </span>
                    <span aria-hidden="true">·</span>
                    <time>{formattedDate}</time>
                  </div>

                  {summaryHtml && (
                    <div
                      className="prose prose-sm prose-slate dark:prose-invert mt-3 max-w-none text-slate-600 dark:text-slate-300 prose-ul:my-1.5 prose-li:my-0.5 prose-p:my-1.5"
                      dangerouslySetInnerHTML={{ __html: summaryHtml }}
                    />
                  )}

                  {award.certificate_url && (
                    <a
                      href={award.certificate_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                    >
                      <span>See certificate</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
