import React, { useState } from 'react';
import { X } from 'lucide-react';
import { pickLabel } from '../i18n/translations';
import { WORKSPACE_ICON_OPTIONS, WorkspaceIcon } from '../lib/workspaceIcons';
import type { LangMode, SidebarGroup } from '../types/lifeos';

interface WorkspaceModalProps {
  lang: LangMode;
  saving: boolean;
  groups: SidebarGroup[];
  defaultCategory?: string;
  onClose: () => void;
  onCreate: (payload: {
    name_bn: string;
    name_en: string;
    category: string;
    icon: string;
  }) => Promise<boolean>;
}

export const WorkspaceModal: React.FC<WorkspaceModalProps> = ({
  lang,
  saving,
  groups,
  defaultCategory,
  onClose,
  onCreate,
}) => {
  const initialCategory = defaultCategory || groups[0]?.slug || 'life';
  const [nameBn, setNameBn] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [icon, setIcon] = useState(initialCategory === 'life' ? 'User' : 'Briefcase');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim() && !nameBn.trim()) return;
    const ok = await onCreate({
      name_bn: nameBn.trim() || nameEn.trim(),
      name_en: nameEn.trim() || nameBn.trim(),
      category,
      icon,
    });
    if (ok) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {lang === 'bn'
              ? 'নতুন ডোমেইন, বিজনেস বা প্রজেক্ট তৈরি'
              : 'Create Domain, Business or Project'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
          {lang === 'bn'
            ? 'তৈরি করার সাথে সাথে আপনার Google Sheet-এ একটি নতুন ট্যাব, কাস্টম ফিল্ড এবং Google Drive-এ আলাদা ফোল্ডার অটোমেটিক তৈরি হবে।'
            : 'Automatically provisions a dedicated Google Sheet tab, starter field schema, and Google Drive folder.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {lang === 'bn' ? 'নাম (বাংলা)' : 'Name (Bangla)'}
              </label>
              <input
                type="text"
                value={nameBn}
                onChange={(e) => setNameBn(e.target.value)}
                placeholder="যেমন: ব্যক্তিগত জীবন / রিসার্চ"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {lang === 'bn' ? 'নাম (English — শিট ট্যাবের জন্য)' : 'Name (English)'}
              </label>
              <input
                type="text"
                required
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="e.g., Personal Life / Research"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {lang === 'bn' ? 'সাইডবার সেকশন গ্রুপ' : 'Sidebar Section Group'}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              {groups.length > 0 ? (
                groups.map((g) => (
                  <option key={g.id} value={g.slug}>
                    {pickLabel(lang, g.name_bn, g.name_en)}
                  </option>
                ))
              ) : (
                <>
                  <option value="life">{lang === 'bn' ? 'লাইফ ডোমেইন' : 'Life Domain'}</option>
                  <option value="business">
                    {lang === 'bn' ? 'বিজনেস ও প্রজেক্ট' : 'Business & Project'}
                  </option>
                </>
              )}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
              {lang === 'bn' ? 'আইকন নির্বাচন করুন' : 'Choose Icon'}
            </label>
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-7">
              {WORKSPACE_ICON_OPTIONS.map((opt) => {
                const selected = icon === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    title={lang === 'bn' ? opt.label_bn : opt.label_en}
                    onClick={() => setIcon(opt.id)}
                    className={`flex flex-col items-center justify-center gap-1 rounded-lg border p-2 text-[10px] transition-colors cursor-pointer ${
                      selected
                        ? 'border-teal-600 bg-teal-50 text-teal-800 dark:border-teal-500 dark:bg-teal-950/60 dark:text-teal-300'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800'
                    }`}
                  >
                    <WorkspaceIcon name={opt.id} className="h-4 w-4" />
                    <span className="max-w-full truncate">
                      {lang === 'bn' ? opt.label_bn : opt.label_en}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300 cursor-pointer"
            >
              {lang === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-60 dark:bg-teal-600 cursor-pointer"
            >
              {saving
                ? lang === 'bn'
                  ? 'তৈরি হচ্ছে...'
                  : 'Provisioning...'
                : lang === 'bn'
                  ? 'তৈরি করুন'
                  : 'Create Space'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
