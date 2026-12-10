import React from 'react';
import type { AuthorData, HomeSection } from '../types/site';
import { HugoIcon } from './Icons';

interface SkillsBlockProps {
  section: HomeSection;
  author: AuthorData;
}

export const SkillsBlock: React.FC<SkillsBlockProps> = ({ section, author }) => {
  const skills = author.skills ?? [];
  if (skills.length === 0) return null;

  const title = section.content?.title;

  return (
    <section id="skills" className="mx-auto max-w-4xl px-4 sm:px-6">
      {title && (
        <h2 className="mb-10 text-center text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          {title}
        </h2>
      )}

      <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-12">
        {skills.map((group) => {
          const fillColor = group.color || '#0d9488';
          const borderColor = group.color_border || '#5eead4';

          return (
            <div key={group.name}>
              <h3 className="mb-6 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                {group.name}
              </h3>

              <div className="space-y-5">
                {group.items.map((item) => {
                  const pct = Math.max(0, Math.min(100, Number(item.percent) || 0));
                  return (
                    <div key={item.name}>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {item.icon && (
                            <HugoIcon
                              name={item.icon}
                              className="h-4 w-4 text-slate-600 dark:text-slate-300"
                            />
                          )}
                          <span className="text-xs font-semibold tracking-wider uppercase text-slate-600 dark:text-slate-300">
                            {item.name}
                          </span>
                        </div>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {pct}%
                        </span>
                      </div>

                      {item.description && (
                        <p className="mb-1.5 text-xs text-slate-500 dark:text-slate-400">
                          {item.description}
                        </p>
                      )}

                      <div
                        className="w-full"
                        role="progressbar"
                        aria-valuenow={pct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${item.name}: ${pct}%`}
                      >
                        <svg
                          viewBox="0 0 400 10"
                          preserveAspectRatio="none"
                          className="h-2.5 w-full overflow-hidden rounded-full"
                        >
                          <rect
                            x="0.5"
                            y="0.5"
                            width="399"
                            height="9"
                            rx="4.5"
                            fill="transparent"
                            stroke={borderColor}
                            strokeWidth="1.2"
                          />
                          <rect
                            x="0"
                            y="0"
                            width={4 * pct}
                            height="10"
                            rx="5"
                            fill={fillColor}
                          />
                        </svg>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
