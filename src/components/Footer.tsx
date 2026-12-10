import React from 'react';
import type { SiteParams } from '../types/site';

interface FooterProps {
  params: SiteParams;
}

export const Footer: React.FC<FooterProps> = ({ params }) => {
  const year = new Date().getFullYear();
  const copyright = params.footer?.copyright;
  const noticeTemplate = copyright?.notice ?? '© {year} Me. This work is licensed under {license}';
  const license = copyright?.license;

  const licenseCode = license?.enable
    ? [
        'CC BY',
        license.allow_commercial === false ? 'NC' : '',
        license.allow_derivatives === false
          ? license.share_alike
            ? 'SA'
            : 'ND'
          : license.share_alike
            ? 'SA'
            : '',
      ]
        .filter(Boolean)
        .join('-') + ' 4.0'
    : '';

  const licenseUrl = license?.enable
    ? `https://creativecommons.org/licenses/${[
        'by',
        license.allow_commercial === false ? 'nc' : '',
        license.allow_derivatives === false
          ? license.share_alike
            ? 'sa'
            : 'nd'
          : license.share_alike
            ? 'sa'
            : '',
      ]
        .filter(Boolean)
        .join('-')}/4.0/`
    : '';

  const parts = noticeTemplate.replace('{year}', String(year)).split('{license}');

  return (
    <footer className="mt-20 border-t border-slate-200/80 py-8 text-center text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <p>
          {parts[0]}
          {license?.enable && (
            <a
              href={licenseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-slate-400/60 underline-offset-2 transition-colors hover:text-slate-800 dark:hover:text-slate-200"
            >
              {licenseCode}
            </a>
          )}
          {parts[1] ?? ''}
        </p>
      </div>
    </footer>
  );
};
