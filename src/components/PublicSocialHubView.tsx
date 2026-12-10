import React, { useState } from 'react';
import { Globe, Plus, Trash2 } from 'lucide-react';
import { pickLabel } from '../i18n/translations';
import type { LangMode, LifeOSBundle, SocialDraft, WritingItem } from '../types/lifeos';

interface PublicSocialHubViewProps {
  lang: LangMode;
  bundle: LifeOSBundle;
  saving: boolean;
  onUpdatePublicProfile: (profile: Record<string, string>) => Promise<boolean>;
  onUpsertRow: (sheetName: string, row: Record<string, unknown>) => Promise<boolean>;
  onDeleteRow: (sheetName: string, id: string) => Promise<boolean>;
  onOpenPublicPreview: () => void;
}

type HubTab = 'profile' | 'writings' | 'social';

export const PublicSocialHubView: React.FC<PublicSocialHubViewProps> = ({
  lang,
  bundle,
  saving,
  onUpdatePublicProfile,
  onUpsertRow,
  onDeleteRow,
  onOpenPublicPreview,
}) => {
  const [activeTab, setActiveTab] = useState<HubTab>('profile');

  // Public Profile form
  const [fullName, setFullName] = useState(bundle.publicProfile.full_name || '');
  const [headline, setHeadline] = useState(bundle.publicProfile.headline || '');
  const [bio, setBio] = useState(bundle.publicProfile.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(bundle.publicProfile.avatar_url || '');
  const [email, setEmail] = useState(bundle.publicProfile.email || '');
  const [websiteUrl, setWebsiteUrl] = useState(bundle.publicProfile.website_url || '');
  const [profileSaved, setProfileSaved] = useState(false);

  // Writings form
  const [showWriteForm, setShowWriteForm] = useState(false);
  const [wrTitle, setWrTitle] = useState('');
  const [wrSubtitle, setWrSubtitle] = useState('');
  const [wrCategory, setWrCategory] = useState('');
  const [wrTags, setWrTags] = useState('');
  const [wrContent, setWrContent] = useState('');
  const [wrStatus, setWrStatus] = useState<'draft' | 'published'>('draft');

  // Social Drafts form
  const [showSocialForm, setShowSocialForm] = useState(false);
  const [socPlatform, setSocPlatform] = useState('Facebook');
  const [socWs, setSocWs] = useState('ws_personal');
  const [socTitle, setSocTitle] = useState('');
  const [socCaption, setSocCaption] = useState('');
  const [socMediaUrl, setSocMediaUrl] = useState('');
  const [socSchedule, setSocSchedule] = useState('');
  const [socStatus, setSocStatus] = useState<'idea' | 'draft' | 'ready' | 'published'>('draft');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onUpdatePublicProfile({
      full_name: fullName.trim(),
      headline: headline.trim(),
      bio: bio.trim(),
      avatar_url: avatarUrl.trim(),
      email: email.trim(),
      website_url: websiteUrl.trim(),
    });
    if (ok) {
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    }
  };

  const handleSaveWriting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wrTitle.trim()) return;
    const slug = wrTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const ok = await onUpsertRow('Writings', {
      slug: slug || `post-${Date.now()}`,
      title: wrTitle.trim(),
      subtitle: wrSubtitle.trim(),
      category: wrCategory.trim(),
      tags: wrTags.trim(),
      content_md: wrContent,
      status: wrStatus,
      published_at: wrStatus === 'published' ? new Date().toISOString() : '',
    } satisfies Partial<WritingItem>);
    if (ok) {
      setWrTitle('');
      setWrSubtitle('');
      setWrCategory('');
      setWrTags('');
      setWrContent('');
      setShowWriteForm(false);
    }
  };

  const handleToggleWritingPublish = async (item: WritingItem) => {
    const next = item.status === 'published' ? 'draft' : 'published';
    await onUpsertRow('Writings', {
      ...item,
      status: next,
      published_at: next === 'published' ? item.published_at || new Date().toISOString() : item.published_at,
    });
  };

  const handleSaveSocialDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!socTitle.trim() && !socCaption.trim()) return;
    const ok = await onUpsertRow('Social_Drafts', {
      platform: socPlatform,
      workspace_id: socWs,
      title: socTitle.trim(),
      caption: socCaption.trim(),
      media_url: socMediaUrl.trim(),
      scheduled_at: socSchedule,
      status: socStatus,
    } satisfies Partial<SocialDraft>);
    if (ok) {
      setSocTitle('');
      setSocCaption('');
      setSocMediaUrl('');
      setSocSchedule('');
      setShowSocialForm(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
          {(
            [
              { id: 'profile', bn: 'পাবলিক প্রোফাইল', en: 'Public Profile' },
              { id: 'writings', bn: 'লেখা ও আর্টিকেল', en: 'Writings & Articles' },
              { id: 'social', bn: 'সোশ্যাল কন্টেন্ট ড্রাফট', en: 'Social Drafts' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {lang === 'bn' ? tab.bn : tab.en}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onOpenPublicPreview}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Globe className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
          <span>{lang === 'bn' ? 'পাবলিক পেজ প্রিভিউ' : 'Open Public Showcase'}</span>
        </button>
      </div>

      {/* TAB 1: PUBLIC PROFILE */}
      {activeTab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950"
        >
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {lang === 'bn' ? 'পাবলিক পরিচিতি সেটিংস' : 'Public Identity & Bio'}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn'
              ? 'ভবিষ্যতে আপনার পাবলিক ওয়েবসাইটে যা প্রদর্শিত হবে তা এখান থেকে এডিট করুন।'
              : 'Configure the public biography and links served on your public showcase endpoint.'}
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">{lang === 'bn' ? 'পূর্ণ নাম' : 'Full Name'}</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">{lang === 'bn' ? 'পদবি / হেডলাইন' : 'Headline'}</label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">{lang === 'bn' ? 'পাবলিক ইমেইল' : 'Public Email'}</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">{lang === 'bn' ? 'প্রোফাইল ছবির লিংক' : 'Avatar URL'}</label>
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium">{lang === 'bn' ? 'ওয়েবসাইট / সোশ্যাল লিংক' : 'Website URL'}</label>
              <input
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium">{lang === 'bn' ? 'সংক্ষিপ্ত পরিচিতি (Bio)' : 'Biography'}</label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <span className="text-xs text-emerald-600 dark:text-emerald-400">
              {profileSaved ? (lang === 'bn' ? 'প্রোফাইল সংরক্ষিত হয়েছে।' : 'Profile saved.') : ''}
            </span>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
            >
              {lang === 'bn' ? 'প্রোফাইল সংরক্ষণ করুন' : 'Save Public Profile'}
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: WRITINGS */}
      {activeTab === 'writings' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'bn' ? 'লেখাসমূহ ও আর্টিকেল পাবলিশার' : 'Writings & Articles'}
            </h2>
            <button
              type="button"
              onClick={() => setShowWriteForm(!showWriteForm)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'নতুন লেখা' : 'New Article'}</span>
            </button>
          </div>

          {showWriteForm && (
            <form
              onSubmit={handleSaveWriting}
              className="mb-6 space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={wrTitle}
                  onChange={(e) => setWrTitle(e.target.value)}
                  placeholder={lang === 'bn' ? 'শিরোনাম' : 'Article Title'}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="text"
                  value={wrSubtitle}
                  onChange={(e) => setWrSubtitle(e.target.value)}
                  placeholder={lang === 'bn' ? 'উপ-শিরোনাম' : 'Subtitle'}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="text"
                  value={wrCategory}
                  onChange={(e) => setWrCategory(e.target.value)}
                  placeholder={lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
                <select
                  value={wrStatus}
                  onChange={(e) => setWrStatus(e.target.value as 'draft' | 'published')}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="draft">{lang === 'bn' ? 'ড্রাফট (Draft)' : 'Draft'}</option>
                  <option value="published">{lang === 'bn' ? 'প্রকাশিত (Published)' : 'Published'}</option>
                </select>
              </div>
              <textarea
                rows={6}
                required
                value={wrContent}
                onChange={(e) => setWrContent(e.target.value)}
                placeholder={lang === 'bn' ? 'Markdown ফরম্যাটে মূল লেখা লিখুন...' : 'Write article content in Markdown...'}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowWriteForm(false)}
                  className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium dark:border-slate-700 cursor-pointer"
                >
                  {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {lang === 'bn' ? 'সংরক্ষণ করুন' : 'Save Article'}
                </button>
              </div>
            </form>
          )}

          {bundle.writings.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-10 text-center dark:border-slate-800">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {lang === 'bn' ? 'এখনো কোনো লেখা যুক্ত করা হয়নি।' : 'No writings or articles created yet.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {bundle.writings.map((wr) => (
                <div key={wr.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{wr.title}</h3>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {wr.category || 'Uncategorized'} · {wr.status}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleWritingPublish(wr)}
                      className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium dark:border-slate-700 cursor-pointer"
                    >
                      {wr.status === 'published'
                        ? lang === 'bn'
                          ? 'ড্রাফট করুন'
                          : 'Unpublish'
                        : lang === 'bn'
                          ? 'পাবলিশ করুন'
                          : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRow('Writings', wr.id)}
                      className="rounded p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SOCIAL CONTENT DRAFTS */}
      {activeTab === 'social' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'bn'
                  ? 'সোশ্যাল মিডিয়া কন্টেন্ট ড্রাফট ও ক্যালেন্ডার'
                  : 'Social Media Content Drafts & Calendar'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'bn'
                  ? 'ভবিষ্যতে Meta (FB/IG/Threads/WA), YouTube ও LinkedIn অটো-পাবলিশিংয়ের জন্য প্রস্তুত স্কিমা।'
                  : 'Ready schema for Facebook, Instagram, Threads, WhatsApp, YouTube & LinkedIn publishing pipelines.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowSocialForm(!showSocialForm)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'নতুন কন্টেন্ট ড্রাফট' : 'New Post Draft'}</span>
            </button>
          </div>

          {showSocialForm && (
            <form
              onSubmit={handleSaveSocialDraft}
              className="mb-6 grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900"
            >
              <select
                value={socPlatform}
                onChange={(e) => setSocPlatform(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="Facebook">Facebook</option>
                <option value="Instagram">Instagram</option>
                <option value="Threads">Threads</option>
                <option value="WhatsApp">WhatsApp</option>
                <option value="YouTube">YouTube</option>
                <option value="LinkedIn">LinkedIn</option>
              </select>
              <select
                value={socWs}
                onChange={(e) => setSocWs(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {bundle.workspaces.map((w) => (
                  <option key={w.id} value={w.id}>
                    {pickLabel(lang, w.name_bn, w.name_en)}
                  </option>
                ))}
              </select>
              <select
                value={socStatus}
                onChange={(e) =>
                  setSocStatus(e.target.value as 'idea' | 'draft' | 'ready' | 'published')
                }
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="idea">Idea</option>
                <option value="draft">Draft</option>
                <option value="ready">Ready to Publish</option>
                <option value="published">Published</option>
              </select>
              <input
                type="text"
                value={socTitle}
                onChange={(e) => setSocTitle(e.target.value)}
                placeholder={lang === 'bn' ? 'ক্যাম্পেইন / টপিক শিরোনাম' : 'Topic / Title'}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:col-span-2 dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                type="datetime-local"
                value={socSchedule}
                onChange={(e) => setSocSchedule(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                type="url"
                value={socMediaUrl}
                onChange={(e) => setSocMediaUrl(e.target.value)}
                placeholder={lang === 'bn' ? 'মিডিয়া / ড্রাইভ লিংক' : 'Media / Drive URL'}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:col-span-3 dark:border-slate-700 dark:bg-slate-950"
              />
              <textarea
                rows={3}
                value={socCaption}
                onChange={(e) => setSocCaption(e.target.value)}
                placeholder={lang === 'bn' ? 'পোস্টের ক্যাপশন বা স্ক্রিপ্ট...' : 'Caption or script...'}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm sm:col-span-3 dark:border-slate-700 dark:bg-slate-950"
              />
              <div className="flex justify-end gap-2 sm:col-span-3">
                <button
                  type="button"
                  onClick={() => setShowSocialForm(false)}
                  className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium dark:border-slate-700 cursor-pointer"
                >
                  {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {lang === 'bn' ? 'ড্রাফট সেভ করুন' : 'Save Draft'}
                </button>
              </div>
            </form>
          )}

          {bundle.socialDrafts.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-10 text-center dark:border-slate-800">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {lang === 'bn'
                  ? 'এখনো কোনো সোশ্যাল কন্টেন্ট ড্রাফট তৈরি করা হয়নি।'
                  : 'No social content drafts created yet.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {bundle.socialDrafts.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-200 p-4 dark:border-slate-800"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
                        {item.platform} · {item.status}
                        {item.scheduled_at ? ` · ${item.scheduled_at.replace('T', ' ')}` : ''}
                      </p>
                      <h3 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                        {item.title || item.platform}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteRow('Social_Drafts', item.id)}
                      className="rounded p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {item.caption && (
                    <p className="mt-2 whitespace-pre-wrap text-xs text-slate-600 dark:text-slate-300">
                      {item.caption}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
