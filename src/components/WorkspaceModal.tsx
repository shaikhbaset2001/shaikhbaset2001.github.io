import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { LangMode } from '../types/lifeos';

interface WorkspaceModalProps {
  lang: LangMode;
  saving: boolean;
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
  onClose,
  onCreate,
}) => {
  const [nameBn, setNameBn] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [category, setCategory] = useState('business');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim() && !nameBn.trim()) return;
    const ok = await onCreate({
      name_bn: nameBn.trim() || nameEn.trim(),
      name_en: nameEn.trim() || nameBn.trim(),
      category,
      icon: category === 'project' ? 'FolderKanban' : 'Briefcase',
    });
    if (ok) onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {lang === 'bn'
              ? 'নতুন বিজনেস বা প্রজেক্ট ওয়ার্কস্পেস'
              : 'New Business or Project Workspace'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
          {lang === 'bn'
            ? 'তৈরি করার সাথে সাথে আপনার Google Sheet-এ একটি নতুন ট্যাব এবং Google Drive-এ আলাদা ফোল্ডার অটোমেটিক তৈরি হবে।'
            : 'Automatically provisions a dedicated Google Sheet tab, custom field schema, and Google Drive subfolder.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium">
              {lang === 'bn' ? 'নাম (বাংলা)' : 'Workspace Name (Bangla)'}
            </label>
            <input
              type="text"
              value={nameBn}
              onChange={(e) => setNameBn(e.target.value)}
              placeholder="যেমন: আমার ই-কমার্স স্টোর"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">
              {lang === 'bn' ? 'নাম (English — শিট ট্যাবের জন্য)' : 'Workspace Name (English)'}
            </label>
            <input
              type="text"
              required
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              placeholder="e.g., Horizon Ventures"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium">
              {lang === 'bn' ? 'ধরন' : 'Category'}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="business">{lang === 'bn' ? 'বিজনেস (Business)' : 'Business'}</option>
              <option value="project">{lang === 'bn' ? 'প্রজেক্ট (Project)' : 'Project'}</option>
              <option value="life">{lang === 'bn' ? 'লাইফ সেকশন (Life Section)' : 'Life Section'}</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium dark:border-slate-700 cursor-pointer"
            >
              {lang === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-60 cursor-pointer"
            >
              {saving
                ? lang === 'bn'
                  ? 'তৈরি হচ্ছে...'
                  : 'Provisioning...'
                : lang === 'bn'
                  ? 'ওয়ার্কস্পেস তৈরি করুন'
                  : 'Create Workspace'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
