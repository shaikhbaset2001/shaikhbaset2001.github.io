import React from 'react';
import { Download } from 'lucide-react';
import bannerImg from '../../assets/media/kalen-emsley-Bkci_8qcdvQ-unsplash.jpg';
import avatarImg from '../../content/authors/admin/avatar.jpg';
import type { ActionButton, AuthorData, HomeSection } from '../types/site';
import { normalizeUrl, renderMarkdown } from '../utils/format';
import { HugoIcon } from './Icons';

interface BiographyBlockProps {
  section: HomeSection;
  author: AuthorData;
  bioMarkdown: string;
}

const AVATAR_SIZE_CLASSES: Record<string, string> = {
  small: 'w-36 h-36 sm:w-40 sm:h-40',
  medium: 'w-44 h-44 sm:w-52 sm:h-52',
  large: 'w-48 h-48 sm:w-64 sm:h-64 md:w-72 md:h-72',
  xl: 'w-56 h-56 sm:w-72 sm:h-72 md:w-80 md:h-80',
  xxl: 'w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96',
};

const AVATAR_SHAPE_CLASSES: Record<string, string> = {
  circle: 'rounded-full',
  square: 'rounded-none',
  rounded: 'rounded-2xl',
};

export const BiographyBlock: React.FC<BiographyBlockProps> = ({
  section,
  author,
  bioMarkdown,
}) => {
  const avatarSize = section.design?.avatar?.size ?? 'medium';
  const avatarShape = section.design?.avatar?.shape ?? 'circle';
  const sizeClass = AVATAR_SIZE_CLASSES[avatarSize] ?? AVATAR_SIZE_CLASSES.medium;
  const shapeClass = AVATAR_SHAPE_CLASSES[avatarShape] ?? AVATAR_SHAPE_CLASSES.circle;
  const button: ActionButton | undefined = section.content?.button;
  const bioHtml = renderMarkdown(bioMarkdown);

  return (
    <section id="about" className="relative">
      {/* Cover Banner */}
      <div className="relative h-52 w-full overflow-hidden bg-slate-200 dark:bg-slate-800 sm:h-64 md:h-72">
        <img
          src={bannerImg}
          alt="Profile cover banner"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/10" />
      </div>

      {/* Profile Content */}
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        {/* Avatar overlapping banner */}
        <div className="-mt-24 flex justify-center sm:-mt-32 md:-mt-36">
          <div className="relative inline-block">
            <img
              src={avatarImg}
              alt={author.name_pronunciation || author.title}
              className={`${sizeClass} ${shapeClass} border-4 border-white bg-white object-cover shadow-lg dark:border-slate-900 dark:bg-slate-900`}
            />
            {author.status?.icon && (
              <span
                title="Status"
                className="absolute -right-2 -bottom-2 flex h-10 w-10 items-center justify-center rounded-full border border-slate-100 bg-white text-xl shadow-md dark:border-slate-700 dark:bg-slate-800"
              >
                {author.status.icon}
              </span>
            )}
          </div>
        </div>

        {/* Name, Pronunciation, Role & Organization */}
        <div className="mt-5 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            {author.title}
          </h1>

          {(author.name_pronunciation || author.pronouns) && (
            <p className="mt-1 text-lg font-medium text-slate-700 dark:text-slate-300">
              {author.name_pronunciation}
              {author.pronouns && (
                <span className="ml-2 text-sm font-normal text-slate-500 dark:text-slate-400">
                  ({author.pronouns})
                </span>
              )}
            </p>
          )}

          {author.role && (
            <p className="mt-2 text-base font-semibold text-slate-800 dark:text-slate-200">
              {author.role}
            </p>
          )}

          {author.organizations && author.organizations.length > 0 && (
            <div className="mt-0.5 flex flex-wrap items-center justify-center gap-x-2 text-base text-slate-600 dark:text-slate-400">
              {author.organizations.map((org, idx) => (
                <React.Fragment key={org.name + idx}>
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  {org.url ? (
                    <a
                      href={org.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-blue-600 dark:hover:text-blue-400"
                    >
                      {org.name}
                    </a>
                  ) : (
                    <span>{org.name}</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Social Profiles */}
          {author.profiles && author.profiles.length > 0 && (
            <ul className="mt-5 flex flex-wrap items-center justify-center gap-4">
              {author.profiles.map((profile, idx) => {
                const isMailto = profile.url.startsWith('mailto:');
                return (
                  <li key={profile.icon + idx}>
                    <a
                      href={profile.url}
                      target={isMailto ? undefined : '_blank'}
                      rel={isMailto ? undefined : 'noopener noreferrer'}
                      aria-label={profile.label || profile.icon.replace('brands/', '')}
                      title={profile.label || profile.icon.replace('brands/', '')}
                      className="inline-flex items-center justify-center rounded-lg p-1.5 text-slate-700 transition-transform hover:-translate-y-0.5 hover:text-blue-600 dark:text-slate-300 dark:hover:text-blue-400"
                    >
                      <HugoIcon name={profile.icon} className="h-6 w-6" />
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Biography Text */}
        {bioHtml && (
          <div
            className="prose prose-slate dark:prose-invert mx-auto mt-7 max-w-2xl text-justify text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:text-[0.95rem]"
            dangerouslySetInnerHTML={{ __html: bioHtml }}
          />
        )}

        {/* CTA Button */}
        {button && button.text && (
          <div className="mt-7 flex justify-center">
            <a
              href={normalizeUrl(button.url)}
              download={button.url.endsWith('.pdf') ? '' : undefined}
              target={button.url.startsWith('http') ? '_blank' : undefined}
              rel={button.url.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 shadow-xs transition-all hover:border-slate-400 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-500 dark:hover:bg-slate-700"
            >
              <Download className="h-4 w-4 text-slate-600 dark:text-slate-300" aria-hidden="true" />
              <span>{button.text}</span>
            </a>
          </div>
        )}
      </div>
    </section>
  );
};
