import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { pickLabel } from '../i18n/translations';
import type { LangMode, SidebarGroup, Workspace } from '../types/lifeos';

interface SidebarGroupModalProps {
  lang: LangMode;
  saving: boolean;
  groups: SidebarGroup[];
  workspaces: Workspace[];
  onClose: () => void;
  onSaveGroup: (group: Partial<SidebarGroup>) => Promise<boolean>;
  onDeleteGroup: (id: string) => Promise<boolean>;
}

export const SidebarGroupModal: React.FC<SidebarGroupModalProps> = ({
  lang,
  saving,
  groups,
  workspaces,
  onClose,
  onSaveGroup,
  onDeleteGroup,
}) => {
  const [nameBn, setNameBn] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editBn, setEditBn] = useState('');
  const [editEn, setEditEn] = useState('');
  const [warningMsg, setWarningMsg] = useState('');

  const sortedGroups = [...groups].sort(
    (a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0),
  );

  const handleAddGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setWarningMsg('');
    if (!nameEn.trim() && !nameBn.trim()) return;

    const rawSlug = (nameEn || nameBn)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
    const slug = rawSlug || `group_${Date.now().toString().slice(-4)}`;

    const maxOrder = sortedGroups.reduce(
      (max, g) => Math.max(max, Number(g.sort_order) || 0),
      0,
    );

    const ok = await onSaveGroup({
      id: `grp_${slug}_${Date.now().toString().slice(-4)}`,
      slug,
      name_bn: nameBn.trim() || nameEn.trim(),
      name_en: nameEn.trim() || nameBn.trim(),
      sort_order: maxOrder + 1,
    });
    if (ok) {
      setNameBn('');
      setNameEn('');
    }
  };

  const handleSaveEdit = async (grp: SidebarGroup) => {
    setWarningMsg('');
    const ok = await onSaveGroup({
      ...grp,
      name_bn: editBn.trim() || grp.name_bn,
      name_en: editEn.trim() || grp.name_en,
    });
    if (ok) {
      setEditingId(null);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= sortedGroups.length) return;
    const current = sortedGroups[index];
    const neighbor = sortedGroups[targetIdx];
    await onSaveGroup({ ...current, sort_order: targetIdx + 1 });
    await onSaveGroup({ ...neighbor, sort_order: index + 1 });
  };

  const handleDelete = async (grp: SidebarGroup) => {
    setWarningMsg('');
    const countInside = workspaces.filter(
      (w) => w.status !== 'deleted' && w.status !== 'archived' && w.category === grp.slug,
    ).length;

    if (countInside > 0) {
      setWarningMsg(
        lang === 'bn'
          ? `এই গ্রুপের ভেতরে ${countInside}টি সক্রিয় ডোমেইন রয়েছে। আগে সেগুলোর গ্রুপ পরিবর্তন বা আর্কাইভ করুন।`
          : `Cannot delete "${grp.name_en}" while ${countInside} active workspace(s) belong to it. Move or archive them first.`,
      );
      return;
    }
    await onDeleteGroup(grp.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {lang === 'bn' ? 'সাইডবার সেকশন গ্রুপ ম্যানেজার' : 'Sidebar Section Groups Manager'}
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
            ? 'সাইডবারের সেকশন গ্রুপ তৈরি, নাম পরিবর্তন এবং উপরে-নিচে সাজিয়ে নিন।'
            : 'Create custom sidebar sections, rename labels, or adjust display order.'}
        </p>

        <form
          onSubmit={handleAddGroup}
          className="mb-5 grid grid-cols-1 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900"
        >
          <input
            type="text"
            value={nameBn}
            onChange={(e) => setNameBn(e.target.value)}
            placeholder={lang === 'bn' ? 'বাংলা নাম (যেমন: গবেষণা)' : 'Bangla Name'}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <input
            type="text"
            required
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            placeholder="English Name (e.g. Research)"
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-1 rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-60 dark:bg-teal-600 whitespace-nowrap cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{lang === 'bn' ? 'নতুন গ্রুপ' : 'Add Group'}</span>
          </button>
        </form>

        {warningMsg && (
          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-300">
            {warningMsg}
          </div>
        )}

        <div className="max-h-72 divide-y divide-slate-200 overflow-y-auto rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {sortedGroups.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'কোনো গ্রুপ নেই। উপরে নতুন গ্রুপ যোগ করুন।' : 'No groups yet.'}
            </div>
          ) : (
            sortedGroups.map((grp, idx) => {
              const count = workspaces.filter(
                (w) =>
                  w.status !== 'deleted' && w.status !== 'archived' && w.category === grp.slug,
              ).length;

              return (
                <div key={grp.id} className="flex items-center justify-between gap-2 px-3 py-2.5">
                  {editingId === grp.id ? (
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={editBn}
                        onChange={(e) => setEditBn(e.target.value)}
                        className="w-32 rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                      <input
                        type="text"
                        value={editEn}
                        onChange={(e) => setEditEn(e.target.value)}
                        className="w-32 rounded border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(grp)}
                        className="rounded bg-teal-700 p-1 text-white cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded border border-slate-300 p-1 text-slate-500 dark:border-slate-700 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                        {pickLabel(lang, grp.name_bn, grp.name_en)}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {grp.slug} · {count} {lang === 'bn' ? 'টি ডোমেইন' : 'spaces'}
                      </p>
                    </div>
                  )}

                  {editingId !== grp.id && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0 || saving}
                        onClick={() => handleMove(idx, -1)}
                        aria-label="Move up"
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === sortedGroups.length - 1 || saving}
                        onClick={() => handleMove(idx, 1)}
                        aria-label="Move down"
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(grp.id);
                          setEditBn(grp.name_bn);
                          setEditEn(grp.name_en);
                        }}
                        aria-label="Edit group"
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleDelete(grp)}
                        aria-label="Delete group"
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
