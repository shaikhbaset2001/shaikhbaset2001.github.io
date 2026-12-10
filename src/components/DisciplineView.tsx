import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  Flame,
  Plus,
  Target,
  Trash2,
} from 'lucide-react';
import { pickLabel } from '../i18n/translations';
import type {
  GoalMilestone,
  Habit,
  LangMode,
  LifeOSBundle,
  ReviewJournal,
  RoutineBlock,
} from '../types/lifeos';

interface DisciplineViewProps {
  lang: LangMode;
  bundle: LifeOSBundle;
  saving: boolean;
  onUpsertRow: (sheetName: string, row: Record<string, unknown>) => Promise<boolean>;
  onDeleteRow: (sheetName: string, id: string) => Promise<boolean>;
  onToggleHabitLog: (habitId: string, dateStr: string) => Promise<void>;
}

type DisciplineTab = 'habits' | 'routine' | 'reviews' | 'goals';

function getLast7Days(): string[] {
  const days: string[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

export const DisciplineView: React.FC<DisciplineViewProps> = ({
  lang,
  bundle,
  saving,
  onUpsertRow,
  onDeleteRow,
  onToggleHabitLog,
}) => {
  const [activeTab, setActiveTab] = useState<DisciplineTab>('habits');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));

  // Habit form state
  const [showHabitForm, setShowHabitForm] = useState(false);
  const [habitBn, setHabitBn] = useState('');
  const [habitEn, setHabitEn] = useState('');
  const defaultDomain = bundle.workspaces[0]?.id || 'general';
  const [habitDomain, setHabitDomain] = useState(defaultDomain);
  const [habitFreq, setHabitFreq] = useState<'daily' | 'weekly'>('daily');
  const [habitTarget, setHabitTarget] = useState('7');

  // Routine form state
  const [showBlockForm, setShowBlockForm] = useState(false);
  const [blkTitle, setBlkTitle] = useState('');
  const [blkStart, setBlkStart] = useState('08:00');
  const [blkEnd, setBlkEnd] = useState('09:00');
  const [blkDomain, setBlkDomain] = useState(defaultDomain);
  const [blkPriority, setBlkPriority] = useState('high');
  const [blkNotes, setBlkNotes] = useState('');

  // Review form state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [revType, setRevType] = useState<'weekly' | 'monthly'>('weekly');
  const [revLabel, setRevLabel] = useState('');
  const [revHighlights, setRevHighlights] = useState('');
  const [revLessons, setRevLessons] = useState('');
  const [revImprovements, setRevImprovements] = useState('');
  const [revMood, setRevMood] = useState('8');

  // Goal form state
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDomain, setGoalDomain] = useState(defaultDomain);
  const [goalDate, setGoalDate] = useState('');
  const [goalNotes, setGoalNotes] = useState('');
  const [goalMilestonesText, setGoalMilestonesText] = useState('');

  const last7Days = useMemo(() => getLast7Days(), []);

  const logLookup = useMemo(() => {
    const map = new Map<string, boolean>();
    for (const log of bundle.habitLogs) {
      if (String(log.completed) === 'true') {
        map.set(`${log.habit_id}::${String(log.log_date).slice(0, 10)}`, true);
      }
    }
    return map;
  }, [bundle.habitLogs]);

  const computeStreak = (habitId: string): number => {
    let streak = 0;
    const cursor = new Date();
    for (let i = 0; i < 365; i++) {
      const dateStr = cursor.toISOString().slice(0, 10);
      if (logLookup.get(`${habitId}::${dateStr}`)) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      } else if (i === 0) {
        // If today isn't checked yet, check yesterday before breaking
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  };

  const handleAddHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitBn.trim() && !habitEn.trim()) return;
    const ok = await onUpsertRow('Discipline_Habits', {
      title_bn: habitBn.trim() || habitEn.trim(),
      title_en: habitEn.trim() || habitBn.trim(),
      domain_id: habitDomain,
      frequency: habitFreq,
      target_per_week: Number(habitTarget) || 7,
      active: true,
    } satisfies Partial<Habit>);
    if (ok) {
      setHabitBn('');
      setHabitEn('');
      setShowHabitForm(false);
    }
  };

  const handleAddBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blkTitle.trim()) return;
    const ok = await onUpsertRow('Routine_Blocks', {
      block_date: selectedDate,
      start_time: blkStart,
      end_time: blkEnd,
      title: blkTitle.trim(),
      domain_id: blkDomain,
      priority: blkPriority,
      status: 'planned',
      notes: blkNotes.trim(),
    } satisfies Partial<RoutineBlock>);
    if (ok) {
      setBlkTitle('');
      setBlkNotes('');
      setShowBlockForm(false);
    }
  };

  const handleCycleBlockStatus = async (block: RoutineBlock) => {
    const nextStatus =
      block.status === 'planned'
        ? 'in_progress'
        : block.status === 'in_progress'
          ? 'done'
          : 'planned';
    await onUpsertRow('Routine_Blocks', { ...block, status: nextStatus });
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revLabel.trim()) return;
    const ok = await onUpsertRow('Reviews_Journal', {
      period_type: revType,
      period_label: revLabel.trim(),
      highlights: revHighlights.trim(),
      lessons: revLessons.trim(),
      improvements: revImprovements.trim(),
      mood_score: Number(revMood) || 8,
    } satisfies Partial<ReviewJournal>);
    if (ok) {
      setRevLabel('');
      setRevHighlights('');
      setRevLessons('');
      setRevImprovements('');
      setShowReviewForm(false);
    }
  };

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    const milestones = goalMilestonesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((text, idx) => ({ id: `ms_${idx}`, text, done: false }));

    const ok = await onUpsertRow('Goals_Milestones', {
      title: goalTitle.trim(),
      domain_id: goalDomain,
      target_date: goalDate,
      progress_percent: 0,
      status: 'active',
      milestones_json: JSON.stringify(milestones),
      notes: goalNotes.trim(),
    } satisfies Partial<GoalMilestone>);
    if (ok) {
      setGoalTitle('');
      setGoalDate('');
      setGoalNotes('');
      setGoalMilestonesText('');
      setShowGoalForm(false);
    }
  };

  const handleToggleMilestone = async (goal: GoalMilestone, milestoneId: string) => {
    let list: Array<{ id: string; text: string; done: boolean }> = [];
    try {
      list = JSON.parse(goal.milestones_json || '[]');
    } catch {
      list = [];
    }
    const updated = list.map((m) => (m.id === milestoneId ? { ...m, done: !m.done } : m));
    const doneCount = updated.filter((m) => m.done).length;
    const pct = updated.length > 0 ? Math.round((doneCount / updated.length) * 100) : 0;
    const status = updated.length > 0 && doneCount === updated.length ? 'completed' : 'active';
    await onUpsertRow('Goals_Milestones', {
      ...goal,
      milestones_json: JSON.stringify(updated),
      progress_percent: pct,
      status,
    });
  };

  const dayBlocks = bundle.routineBlocks
    .filter((b) => String(b.block_date).slice(0, 10) === selectedDate)
    .sort((a, b) => String(a.start_time).localeCompare(String(b.start_time)));

  return (
    <div className="space-y-6">
      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
        {(
          [
            { id: 'habits', icon: Flame, bn: 'হ্যাবিট ও স্ট্রিক', en: 'Habits & Streaks' },
            { id: 'routine', icon: CalendarClock, bn: 'টাইম ব্লকিং রুটিন', en: 'Time Blocking' },
            { id: 'reviews', icon: BookOpen, bn: 'সাপ্তাহিক / মাসিক রিভিউ', en: 'Reviews & Journal' },
            { id: 'goals', icon: Target, bn: 'গোল ও মাইলস্টোন', en: 'Goals & Milestones' },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? tab.bn : tab.en}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: HABITS */}
      {activeTab === 'habits' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'bn' ? 'দৈনিক হ্যাবিট ও ৭-দিনের স্ট্রিক' : 'Daily Habits & 7-Day Streak'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'bn'
                  ? 'প্রতিদিন টিক চিহ্ন দিয়ে আপনার ডিসিপ্লিন স্ট্রিক ধরে রাখুন।'
                  : 'Check off daily routines to build verifiable streaks.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowHabitForm(!showHabitForm)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'নতুন হ্যাবিট' : 'Add Habit'}</span>
            </button>
          </div>

          {showHabitForm && (
            <form
              onSubmit={handleAddHabit}
              className="mb-6 grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {lang === 'bn' ? 'হ্যাবিটের নাম (বাংলা)' : 'Habit Title (Bangla)'}
                </label>
                <input
                  type="text"
                  value={habitBn}
                  onChange={(e) => setHabitBn(e.target.value)}
                  placeholder="যেমন: ফজরের পর ৩০ মিনিট পড়া"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {lang === 'bn' ? 'হ্যাবিটের নাম (English)' : 'Habit Title (English)'}
                </label>
                <input
                  type="text"
                  value={habitEn}
                  onChange={(e) => setHabitEn(e.target.value)}
                  placeholder="e.g., 30m Morning Reading"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {lang === 'bn' ? 'ডোমেইন' : 'Domain'}
                </label>
                <select
                  value={habitDomain}
                  onChange={(e) => setHabitDomain(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  {bundle.workspaces.length === 0 && (
                    <option value="general">{lang === 'bn' ? 'সাধারণ (General)' : 'General'}</option>
                  )}
                  {bundle.workspaces.map((w) => (
                    <option key={w.id} value={w.id}>
                      {pickLabel(lang, w.name_bn, w.name_en)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {lang === 'bn' ? 'ফ্রিকোয়েন্সি' : 'Frequency'}
                  </label>
                  <select
                    value={habitFreq}
                    onChange={(e) => setHabitFreq(e.target.value as 'daily' | 'weekly')}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="daily">{lang === 'bn' ? 'দৈনিক' : 'Daily'}</option>
                    <option value="weekly">{lang === 'bn' ? 'সাপ্তাহিক' : 'Weekly'}</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {lang === 'bn' ? 'সাপ্তাহিক লক্ষ্য' : 'Days/Week'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={7}
                    value={habitTarget}
                    onChange={(e) => setHabitTarget(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setShowHabitForm(false)}
                  className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-60 cursor-pointer"
                >
                  {lang === 'bn' ? 'হ্যাবিট সংরক্ষণ করুন' : 'Save Habit'}
                </button>
              </div>
            </form>
          )}

          {bundle.habits.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-10 text-center dark:border-slate-800">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {lang === 'bn'
                  ? 'এখনো কোনো হ্যাবিট তৈরি করা হয়নি। শুরু করতে ওপরের বাটনে ক্লিক করুন।'
                  : 'No habits created yet. Add your first habit to begin tracking discipline.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2.5 pr-4">{lang === 'bn' ? 'হ্যাবিট' : 'Habit'}</th>
                    {last7Days.map((d) => (
                      <th key={d} className="px-2 py-2.5 text-center font-mono">
                        {d.slice(5)}
                      </th>
                    ))}
                    <th className="px-3 py-2.5 text-right">{lang === 'bn' ? 'স্ট্রিক' : 'Streak'}</th>
                    <th className="py-2.5 pl-2 text-right">{lang === 'bn' ? 'অ্যাকশন' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {bundle.habits.map((habit) => {
                    const streak = computeStreak(habit.id);
                    return (
                      <tr key={habit.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/50">
                        <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100">
                          {pickLabel(lang, habit.title_bn, habit.title_en)}
                        </td>
                        {last7Days.map((day) => {
                          const checked = Boolean(logLookup.get(`${habit.id}::${day}`));
                          return (
                            <td key={day} className="px-2 py-3 text-center">
                              <button
                                type="button"
                                onClick={() => onToggleHabitLog(habit.id, day)}
                                aria-label={`Toggle ${habit.title_en} on ${day}`}
                                className="inline-flex items-center justify-center rounded-md p-1 transition hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                              >
                                {checked ? (
                                  <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                  <Circle className="h-5 w-5 text-slate-300 dark:text-slate-600" />
                                )}
                              </button>
                            </td>
                          );
                        })}
                        <td className="px-3 py-3 text-right font-mono text-xs font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                          {streak}d
                        </td>
                        <td className="py-3 pl-2 text-right">
                          <button
                            type="button"
                            onClick={() => onDeleteRow('Discipline_Habits', habit.id)}
                            aria-label="Delete habit"
                            className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: TIME BLOCKING ROUTINE */}
      {activeTab === 'routine' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'bn' ? 'টাইম ব্লকিং ও দৈনিক রুটিন' : 'Daily Time Blocking Planner'}
              </h2>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowBlockForm(!showBlockForm)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'নতুন সময় ব্লক' : 'Add Time Block'}</span>
            </button>
          </div>

          {showBlockForm && (
            <form
              onSubmit={handleAddBlock}
              className="mb-6 grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium">
                  {lang === 'bn' ? 'কাজের শিরোনাম' : 'Block Title'}
                </label>
                <input
                  type="text"
                  required
                  value={blkTitle}
                  onChange={(e) => setBlkTitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  {lang === 'bn' ? 'ডোমেইন' : 'Domain'}
                </label>
                <select
                  value={blkDomain}
                  onChange={(e) => setBlkDomain(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  {bundle.workspaces.length === 0 && (
                    <option value="general">{lang === 'bn' ? 'সাধারণ (General)' : 'General'}</option>
                  )}
                  {bundle.workspaces.map((w) => (
                    <option key={w.id} value={w.id}>
                      {pickLabel(lang, w.name_bn, w.name_en)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  {lang === 'bn' ? 'শুরুর সময়' : 'Start Time'}
                </label>
                <input
                  type="time"
                  value={blkStart}
                  onChange={(e) => setBlkStart(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  {lang === 'bn' ? 'শেষের সময়' : 'End Time'}
                </label>
                <input
                  type="time"
                  value={blkEnd}
                  onChange={(e) => setBlkEnd(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  {lang === 'bn' ? 'গুরুত্ব (Priority)' : 'Priority'}
                </label>
                <select
                  value={blkPriority}
                  onChange={(e) => setBlkPriority(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
              <div className="sm:col-span-3">
                <label className="mb-1 block text-xs font-medium">
                  {lang === 'bn' ? 'নোট (ঐচ্ছিক)' : 'Notes (Optional)'}
                </label>
                <input
                  type="text"
                  value={blkNotes}
                  onChange={(e) => setBlkNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div className="flex justify-end gap-2 sm:col-span-3">
                <button
                  type="button"
                  onClick={() => setShowBlockForm(false)}
                  className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium dark:border-slate-700 cursor-pointer"
                >
                  {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
                >
                  {lang === 'bn' ? 'সংরক্ষণ করুন' : 'Save Block'}
                </button>
              </div>
            </form>
          )}

          {dayBlocks.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-10 text-center dark:border-slate-800">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {lang === 'bn'
                  ? `${selectedDate} তারিখের জন্য কোনো সময় ব্লক নেই।`
                  : `No time blocks scheduled for ${selectedDate}.`}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {dayBlocks.map((blk) => (
                <div key={blk.id} className="flex flex-wrap items-center justify-between gap-4 py-3.5">
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {blk.start_time} – {blk.end_time}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {blk.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {blk.priority}
                        {blk.notes ? ` · ${blk.notes}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCycleBlockStatus(blk)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                        blk.status === 'done'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : blk.status === 'in_progress'
                            ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300'
                            : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {blk.status}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRow('Routine_Blocks', blk.id)}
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

      {/* TAB 3: WEEKLY & MONTHLY REVIEWS */}
      {activeTab === 'reviews' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'bn' ? 'সাপ্তাহিক ও মাসিক রিভিউ জার্নাল' : 'Weekly & Monthly Review Journal'}
            </h2>
            <button
              type="button"
              onClick={() => setShowReviewForm(!showReviewForm)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'নতুন রিভিউ লিখুন' : 'New Review'}</span>
            </button>
          </div>

          {showReviewForm && (
            <form
              onSubmit={handleAddReview}
              className="mb-6 space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    {lang === 'bn' ? 'রিভিউ ধরন' : 'Period Type'}
                  </label>
                  <select
                    value={revType}
                    onChange={(e) => setRevType(e.target.value as 'weekly' | 'monthly')}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="weekly">{lang === 'bn' ? 'সাপ্তাহিক' : 'Weekly'}</option>
                    <option value="monthly">{lang === 'bn' ? 'মাসিক' : 'Monthly'}</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    {lang === 'bn' ? 'সময়কাল লেবেল' : 'Period Label'}
                  </label>
                  <input
                    type="text"
                    required
                    value={revLabel}
                    onChange={(e) => setRevLabel(e.target.value)}
                    placeholder="e.g., 2026-W50 / Dec 2026"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    {lang === 'bn' ? 'সন্তুষ্টি স্কোর (১-১০)' : 'Score (1-10)'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={revMood}
                    onChange={(e) => setRevMood(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  {lang === 'bn' ? 'প্রধান অর্জন ও হাইলাইটস' : 'Key Highlights & Wins'}
                </label>
                <textarea
                  rows={2}
                  value={revHighlights}
                  onChange={(e) => setRevHighlights(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    {lang === 'bn' ? 'শিক্ষা (Lessons Learned)' : 'Lessons Learned'}
                  </label>
                  <textarea
                    rows={2}
                    value={revLessons}
                    onChange={(e) => setRevLessons(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    {lang === 'bn' ? 'পরবর্তী উন্নতির ক্ষেত্র' : 'Next Improvements'}
                  </label>
                  <textarea
                    rows={2}
                    value={revImprovements}
                    onChange={(e) => setRevImprovements(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowReviewForm(false)}
                  className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium dark:border-slate-700 cursor-pointer"
                >
                  {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
                >
                  {lang === 'bn' ? 'রিভিউ সেভ করুন' : 'Save Review'}
                </button>
              </div>
            </form>
          )}

          {bundle.reviews.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-10 text-center dark:border-slate-800">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {lang === 'bn'
                  ? 'এখনো কোনো সাপ্তাহিক বা মাসিক রিভিউ লেখা হয়নি।'
                  : 'No weekly or monthly reviews logged yet.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {bundle.reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="rounded-lg border border-slate-200 p-4 dark:border-slate-800"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {rev.period_label}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {rev.period_type} · {lang === 'bn' ? 'স্কোর' : 'Score'}:{' '}
                        <span className="font-mono">{rev.mood_score}/10</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteRow('Reviews_Journal', rev.id)}
                      className="rounded p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-3 text-xs text-slate-700 sm:grid-cols-3 dark:text-slate-300">
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {lang === 'bn' ? 'হাইলাইটস' : 'Highlights'}
                      </p>
                      <p className="mt-1 whitespace-pre-wrap">{rev.highlights || '—'}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {lang === 'bn' ? 'শিক্ষা' : 'Lessons'}
                      </p>
                      <p className="mt-1 whitespace-pre-wrap">{rev.lessons || '—'}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {lang === 'bn' ? 'পরবর্তী পদক্ষেপ' : 'Improvements'}
                      </p>
                      <p className="mt-1 whitespace-pre-wrap">{rev.improvements || '—'}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: GOALS & MILESTONES */}
      {activeTab === 'goals' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'bn' ? 'গোল এবং মাইলস্টোন ট্র্যাকার' : 'Goals & Milestones Tracker'}
            </h2>
            <button
              type="button"
              onClick={() => setShowGoalForm(!showGoalForm)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'নতুন গোল যোগ করুন' : 'Add Goal'}</span>
            </button>
          </div>

          {showGoalForm && (
            <form
              onSubmit={handleAddGoal}
              className="mb-6 space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    {lang === 'bn' ? 'গোলের শিরোনাম' : 'Goal Title'}
                  </label>
                  <input
                    type="text"
                    required
                    value={goalTitle}
                    onChange={(e) => setGoalTitle(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    {lang === 'bn' ? 'ডোমেইন' : 'Domain'}
                  </label>
                  <select
                    value={goalDomain}
                    onChange={(e) => setGoalDomain(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    {bundle.workspaces.length === 0 && (
                      <option value="general">{lang === 'bn' ? 'সাধারণ (General)' : 'General'}</option>
                    )}
                    {bundle.workspaces.map((w) => (
                      <option key={w.id} value={w.id}>
                        {pickLabel(lang, w.name_bn, w.name_en)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    {lang === 'bn' ? 'টার্গেট তারিখ' : 'Target Date'}
                  </label>
                  <input
                    type="date"
                    value={goalDate}
                    onChange={(e) => setGoalDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  {lang === 'bn'
                    ? 'মাইলস্টোন তালিকা (প্রতি লাইনে একটি করে লিখুন)'
                    : 'Milestones (one per line)'}
                </label>
                <textarea
                  rows={3}
                  value={goalMilestonesText}
                  onChange={(e) => setGoalMilestonesText(e.target.value)}
                  placeholder={
                    lang === 'bn'
                      ? 'ধাপ ১: রিসার্চ সম্পন্ন\nধাপ ২: প্ল্যান চূড়ান্ত'
                      : 'Step 1: Complete research\nStep 2: Launch milestone'
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  {lang === 'bn' ? 'নোট' : 'Notes'}
                </label>
                <input
                  type="text"
                  value={goalNotes}
                  onChange={(e) => setGoalNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowGoalForm(false)}
                  className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium dark:border-slate-700 cursor-pointer"
                >
                  {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
                >
                  {lang === 'bn' ? 'গোল সংরক্ষণ করুন' : 'Save Goal'}
                </button>
              </div>
            </form>
          )}

          {bundle.goals.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-10 text-center dark:border-slate-800">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {lang === 'bn'
                  ? 'এখনো কোনো গোল যোগ করা হয়নি।'
                  : 'No goals or milestones added yet.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {bundle.goals.map((goal) => {
                let milestones: Array<{ id: string; text: string; done: boolean }> = [];
                try {
                  milestones = JSON.parse(goal.milestones_json || '[]');
                } catch {
                  milestones = [];
                }
                const pct = Number(goal.progress_percent) || 0;
                return (
                  <div
                    key={goal.id}
                    className="rounded-lg border border-slate-200 p-5 dark:border-slate-800"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {goal.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {goal.target_date ? `${goal.target_date} · ` : ''}
                          {goal.status} · <span className="font-mono">{pct}%</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteRow('Goals_Milestones', goal.id)}
                        className="rounded p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <svg viewBox="0 0 100 4" preserveAspectRatio="none" className="h-full w-full">
                        <rect x="0" y="0" width={pct} height="4" fill="#0f766e" />
                      </svg>
                    </div>

                    {milestones.length > 0 && (
                      <ul className="mt-4 space-y-2">
                        {milestones.map((ms) => (
                          <li key={ms.id}>
                            <button
                              type="button"
                              onClick={() => handleToggleMilestone(goal, ms.id)}
                              className="flex items-center gap-2 text-left text-xs cursor-pointer"
                            >
                              {ms.done ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                              ) : (
                                <Circle className="h-4 w-4 shrink-0 text-slate-400" />
                              )}
                              <span
                                className={
                                  ms.done
                                    ? 'line-through text-slate-400'
                                    : 'text-slate-700 dark:text-slate-300'
                                }
                              >
                                {ms.text}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
