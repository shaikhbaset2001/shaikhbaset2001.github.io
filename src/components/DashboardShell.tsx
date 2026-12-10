'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Flame,
  FolderOpen,
  Globe,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  RefreshCw,
  Settings,
  Sun,
  Wallet,
  X,
} from 'lucide-react';
import {
  bootstrapLifeOS,
  callGas,
  fetchAuthStatus,
  setAuthToken,
} from '@/lib/api';
import { WorkspaceIcon } from '@/lib/workspaceIcons';
import { pickLabel, t } from '@/i18n/translations';
import type {
  ActiveNavId,
  LangMode,
  LifeOSBundle,
  MediaItem,
  SchemaField,
  SidebarGroup,
  ThemeMode,
  Workspace,
} from '@/types/lifeos';
import { AuthGate } from '@/components/AuthGate';
import { SetupAssistant } from '@/components/SetupAssistant';
import { OverviewView } from '@/components/OverviewView';
import { DisciplineView } from '@/components/DisciplineView';
import { FinanceView } from '@/components/FinanceView';
import { DynamicDomainView } from '@/components/DynamicDomainView';
import { MediaVaultView } from '@/components/MediaVaultView';
import { PublicSocialHubView } from '@/components/PublicSocialHubView';
import { WorkspaceModal } from '@/components/WorkspaceModal';
import { SidebarGroupModal } from '@/components/SidebarGroupModal';

export function DashboardShell() {
  const router = useRouter();
  const [lang, setLang] = useState<LangMode>('bn');
  const [theme, setTheme] = useState<ThemeMode>('light');

  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [envPasswordConfigured, setEnvPasswordConfigured] = useState(false);
  const [missingEnv, setMissingEnv] = useState<string[]>([]);

  const [activeNav, setActiveNav] = useState<ActiveNavId>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [loadingData, setLoadingData] = useState(false);
  const [saving, setSaving] = useState(false);
  const [gasNotConfigured, setGasNotConfigured] = useState(false);
  const [gasError, setGasError] = useState('');
  const [bundle, setBundle] = useState<LifeOSBundle | null>(null);
  const [toastMsg, setToastMsg] = useState('');
  const [displayCurrency, setDisplayCurrency] = useState<'BDT' | 'USD'>('BDT');
  const [showWorkspaceModal, setShowWorkspaceModal] = useState(false);
  const [workspaceDefaultCategory, setWorkspaceDefaultCategory] = useState<string>('life');
  const [showGroupModal, setShowGroupModal] = useState(false);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('lifeos-lang');
      if (savedLang === 'en' || savedLang === 'bn') {
        setLang(savedLang);
      }
      if (document.documentElement.classList.contains('dark')) {
        setTheme('dark');
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const toggleTheme = () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (next === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    try {
      localStorage.setItem('lifeos-theme', next);
    } catch {
      // ignore
    }
  };

  const toggleLang = () => {
    const next: LangMode = lang === 'bn' ? 'en' : 'bn';
    setLang(next);
    try {
      localStorage.setItem('lifeos-lang', next);
    } catch {
      // ignore
    }
  };

  const loadAuthAndBootstrap = useCallback(async () => {
    try {
      const status = await fetchAuthStatus();
      setAuthenticated(status.authenticated);
      setEnvPasswordConfigured(status.envPasswordConfigured);
      setMissingEnv(status.missingEnv || []);
      setAuthChecked(true);
    } catch {
      setAuthChecked(true);
    }
  }, []);

  const syncData = useCallback(async () => {
    setLoadingData(true);
    setGasError('');
    try {
      const res = await bootstrapLifeOS();
      if (res.notConfigured) {
        setGasNotConfigured(true);
        setMissingEnv(res.missing || []);
        setBundle(null);
      } else if (!res.ok) {
        setGasNotConfigured(true);
        setGasError(res.error || 'Failed to load data from Apps Script.');
      } else if (res.data) {
        setGasNotConfigured(false);
        setBundle(res.data);
        if (res.data.config?.default_currency === 'USD') {
          setDisplayCurrency('USD');
        }
      }
    } catch {
      setGasError('Failed to connect to proxy server.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    loadAuthAndBootstrap();
  }, [loadAuthAndBootstrap]);

  useEffect(() => {
    if (authenticated) {
      syncData();
    }
  }, [authenticated, syncData]);

  const handleLogout = useCallback(() => {
    setAuthToken(null);
    setAuthenticated(false);
    setBundle(null);
  }, []);

  // 15-minute inactivity auto-logout safeguard
  useEffect(() => {
    if (!authenticated) return;
    const INACTIVITY_LIMIT_MS = 15 * 60 * 1000;
    let timerId: ReturnType<typeof setTimeout> = setTimeout(() => {
      handleLogout();
    }, INACTIVITY_LIMIT_MS);

    const resetTimer = () => {
      clearTimeout(timerId);
      timerId = setTimeout(() => {
        handleLogout();
      }, INACTIVITY_LIMIT_MS);
    };

    const activityEvents = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'] as const;
    activityEvents.forEach((evt) => window.addEventListener(evt, resetTimer, { passive: true }));

    return () => {
      clearTimeout(timerId);
      activityEvents.forEach((evt) => window.removeEventListener(evt, resetTimer));
    };
  }, [authenticated, handleLogout]);

  const handleUpsertRow = async (
    sheetName: string,
    row: Record<string, unknown>,
  ): Promise<boolean> => {
    setSaving(true);
    try {
      const res = await callGas('upsertRow', { sheetName, row });
      if (!res.ok) {
        showToast(res.error || 'Failed to save row.');
        return false;
      }
      await syncData();
      showToast(lang === 'bn' ? 'সংরক্ষিত হয়েছে' : 'Saved to Google Sheet');
      return true;
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRow = async (sheetName: string, id: string): Promise<boolean> => {
    setSaving(true);
    try {
      const res = await callGas('deleteRow', { sheetName, id });
      if (!res.ok) {
        showToast(res.error || 'Delete failed.');
        return false;
      }
      await syncData();
      showToast(lang === 'bn' ? 'মুছে ফেলা হয়েছে' : 'Deleted');
      return true;
    } finally {
      setSaving(false);
    }
  };

  const handleToggleHabitLog = async (habitId: string, dateStr: string) => {
    if (!bundle) return;
    const existing = bundle.habitLogs.find(
      (l) => l.habit_id === habitId && String(l.log_date).slice(0, 10) === dateStr,
    );
    const nextCompleted = !(existing && String(existing.completed) === 'true');
    await handleUpsertRow('Discipline_Habit_Logs', {
      id: existing?.id || `hlog_${habitId}_${dateStr}`,
      habit_id: habitId,
      log_date: dateStr,
      completed: nextCompleted,
    });
  };

  const handleCreateWorkspace = async (payload: {
    name_bn: string;
    name_en: string;
    category: string;
    icon: string;
  }): Promise<boolean> => {
    setSaving(true);
    try {
      const res = await callGas('createWorkspace', payload);
      if (!res.ok) {
        showToast(res.error || 'Failed to create workspace');
        return false;
      }
      await syncData();
      const created = res.workspace as Workspace | undefined;
      if (created?.id) {
        setActiveNav(`ws:${created.id}`);
      }
      showToast(
        lang === 'bn'
          ? 'নতুন ওয়ার্কস্পেস, শিট ট্যাব ও ড্রাইভ ফোল্ডার তৈরি হয়েছে'
          : 'Workspace, Sheet Tab & Drive Folder created',
      );
      return true;
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateWorkspace = async (ws: Partial<Workspace>): Promise<boolean> => {
    setSaving(true);
    try {
      const res = await callGas('updateWorkspace', ws as Record<string, unknown>);
      if (!res.ok) {
        showToast(res.error || 'Update failed');
        return false;
      }
      await syncData();
      return true;
    } finally {
      setSaving(false);
    }
  };

  const handleArchiveWorkspace = async (id: string): Promise<boolean> => {
    setSaving(true);
    try {
      const res = await callGas('deleteWorkspace', { id });
      if (!res.ok) {
        showToast(res.error || 'Archive failed');
        return false;
      }
      setActiveNav('overview');
      await syncData();
      return true;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSchemaField = async (field: Partial<SchemaField>): Promise<boolean> => {
    setSaving(true);
    try {
      const res = await callGas('saveSchemaField', field as Record<string, unknown>);
      if (!res.ok) {
        showToast(res.error || 'Schema save failed');
        return false;
      }
      await syncData();
      return true;
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSchemaField = async (id: string): Promise<boolean> => {
    setSaving(true);
    try {
      const res = await callGas('deleteSchemaField', { id });
      if (!res.ok) return false;
      await syncData();
      return true;
    } finally {
      setSaving(false);
    }
  };

  const handleUploadMedia = async (payload: {
    fileName: string;
    mimeType: string;
    base64Data: string;
    workspaceId: string;
    tags: string;
    isPublic: boolean;
  }): Promise<boolean> => {
    setSaving(true);
    try {
      const res = await callGas('uploadMedia', payload);
      if (!res.ok) {
        showToast(res.error || 'Upload failed');
        return false;
      }
      await syncData();
      showToast(lang === 'bn' ? 'গুগল ড্রাইভে আপলোড সম্পন্ন' : 'Uploaded to Google Drive');
      return true;
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMedia = async (item: MediaItem): Promise<boolean> => {
    setSaving(true);
    try {
      const res = await callGas('deleteMedia', {
        id: item.id,
        driveFileId: item.drive_file_id,
      });
      if (!res.ok) return false;
      await syncData();
      return true;
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateConfig = async (updates: Record<string, string>): Promise<boolean> => {
    setSaving(true);
    try {
      const res = await callGas('updateConfig', updates);
      if (!res.ok) return false;
      await syncData();
      showToast(lang === 'bn' ? 'সেটিংস আপডেট হয়েছে' : 'Config updated');
      return true;
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePublicProfile = async (profile: Record<string, string>): Promise<boolean> => {
    setSaving(true);
    try {
      const res = await callGas('updatePublicProfile', profile);
      if (!res.ok) return false;
      await syncData();
      return true;
    } finally {
      setSaving(false);
    }
  };

  const openPublicRoute = () => {
    router.push('/');
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-sm text-slate-500 dark:bg-slate-900 dark:text-slate-400">
        {lang === 'bn' ? 'লোড হচ্ছে...' : 'Loading...'}
      </div>
    );
  }

  if (!authenticated) {
    return (
      <AuthGate
        envPasswordConfigured={envPasswordConfigured}
        lang={lang}
        theme={theme}
        onToggleLang={toggleLang}
        onToggleTheme={toggleTheme}
        onAuthenticated={() => {
          setAuthenticated(true);
        }}
        onOpenPublic={openPublicRoute}
      />
    );
  }

  const sidebarGroups: SidebarGroup[] = (
    bundle?.sidebarGroups && bundle.sidebarGroups.length > 0
      ? [...bundle.sidebarGroups]
      : [
          {
            id: 'grp_life',
            slug: 'life',
            name_bn: 'লাইফ ডোমেইনসমূহ',
            name_en: 'Life Domains',
            sort_order: 1,
          },
          {
            id: 'grp_business',
            slug: 'business',
            name_bn: 'বিজনেস ও প্রজেক্ট',
            name_en: 'Businesses & Projects',
            sort_order: 2,
          },
        ]
  ).sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0));

  const activeWorkspaces = (bundle?.workspaces || [])
    .filter((w) => w.status !== 'deleted' && w.status !== 'archived')
    .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0));

  const knownGroupSlugs = new Set(sidebarGroups.map((g) => g.slug));
  const orphanWorkspaces = activeWorkspaces.filter(
    (w) => !knownGroupSlugs.has(w.category) && !(w.category === 'project' && knownGroupSlugs.has('business')),
  );

  const openNewWorkspaceModal = (categorySlug: string) => {
    setWorkspaceDefaultCategory(categorySlug);
    setShowWorkspaceModal(true);
  };

  const selectedWorkspace = activeNav.startsWith('ws:')
    ? activeWorkspaces.find((w) => w.id === activeNav.slice(3))
    : undefined;

  const currentBreadcrumb = (() => {
    if (activeNav === 'overview') return t(lang, 'overview');
    if (activeNav === 'discipline') return t(lang, 'discipline');
    if (activeNav === 'finance') return t(lang, 'finance');
    if (activeNav === 'media') return t(lang, 'media');
    if (activeNav === 'public_hub') return t(lang, 'publicHub');
    if (activeNav === 'settings') return t(lang, 'settings');
    if (selectedWorkspace)
      return pickLabel(lang, selectedWorkspace.name_bn, selectedWorkspace.name_en);
    return t(lang, 'brand');
  })();

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between border-r border-slate-200 bg-slate-50 px-3 py-5 dark:border-slate-800 dark:bg-slate-950">
      <div className="space-y-6 overflow-y-auto">
        <div className="flex items-center justify-between px-2">
          <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
            {t(lang, 'brand')}
          </span>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded p-1 text-slate-500 lg:hidden cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="space-y-1">
          {(
            [
              { id: 'overview', icon: LayoutDashboard, label: t(lang, 'overview') },
              { id: 'discipline', icon: Flame, label: t(lang, 'discipline') },
              { id: 'finance', icon: Wallet, label: t(lang, 'finance') },
              { id: 'media', icon: FolderOpen, label: t(lang, 'media') },
              { id: 'public_hub', icon: Globe, label: t(lang, 'publicHub') },
              { id: 'settings', icon: Settings, label: t(lang, 'settings') },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  setSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-teal-700 text-white dark:bg-teal-600'
                    : 'text-slate-700 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800/70'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {sidebarGroups.map((grp) => {
          const groupSpaces = activeWorkspaces.filter(
            (w) =>
              w.category === grp.slug ||
              (grp.slug === 'business' && w.category === 'project' && !knownGroupSlugs.has('project')),
          );

          return (
            <div key={grp.id}>
              <div className="mb-1.5 flex items-center justify-between px-3">
                <p className="truncate text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {pickLabel(lang, grp.name_bn, grp.name_en)}
                </p>
                <button
                  type="button"
                  disabled={gasNotConfigured}
                  onClick={() => openNewWorkspaceModal(grp.slug)}
                  aria-label={`Add item to ${grp.name_en}`}
                  className="rounded p-0.5 text-teal-700 hover:bg-teal-50 disabled:opacity-40 dark:text-teal-400 dark:hover:bg-teal-950/60 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <nav className="space-y-1">
                {groupSpaces.map((ws) => {
                  const navId: ActiveNavId = `ws:${ws.id}`;
                  const active = activeNav === navId;
                  return (
                    <button
                      key={ws.id}
                      type="button"
                      onClick={() => {
                        setActiveNav(navId);
                        setSidebarOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-teal-700 text-white dark:bg-teal-600'
                          : 'text-slate-700 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <WorkspaceIcon name={ws.icon} />
                      <span className="truncate">{pickLabel(lang, ws.name_bn, ws.name_en)}</span>
                    </button>
                  );
                })}
                {groupSpaces.length === 0 && (
                  <button
                    type="button"
                    disabled={gasNotConfigured}
                    onClick={() => openNewWorkspaceModal(grp.slug)}
                    className="flex w-full items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:border-teal-600 hover:text-teal-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-400 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">
                      {lang === 'bn' ? 'নতুন ডোমেইন / সেকশন' : 'Add New Space'}
                    </span>
                  </button>
                )}
              </nav>
            </div>
          );
        })}

        {orphanWorkspaces.length > 0 && (
          <div>
            <p className="mb-1.5 px-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'অন্যান্য সেকশন' : 'Other Spaces'}
            </p>
            <nav className="space-y-1">
              {orphanWorkspaces.map((ws) => {
                const navId: ActiveNavId = `ws:${ws.id}`;
                const active = activeNav === navId;
                return (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() => {
                      setActiveNav(navId);
                      setSidebarOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-teal-700 text-white dark:bg-teal-600'
                        : 'text-slate-700 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <WorkspaceIcon name={ws.icon} />
                    <span className="truncate">{pickLabel(lang, ws.name_bn, ws.name_en)}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        )}

        <div>
          <button
            type="button"
            disabled={gasNotConfigured}
            onClick={() => setShowGroupModal(true)}
            className="flex w-full items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Layers className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
            <span className="truncate">
              {lang === 'bn' ? 'সেকশন গ্রুপ সাজান / যোগ করুন' : 'Manage Sidebar Groups'}
            </span>
          </button>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200/60 hover:text-red-600 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>{t(lang, 'logout')}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="w-64 shrink-0">{sidebarContent}</div>
          <div className="flex-1 bg-black/40" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-xs sm:px-6 dark:border-slate-800 dark:bg-slate-950/95">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-slate-200 p-1.5 text-slate-700 lg:hidden dark:border-slate-700 dark:text-slate-300 cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="truncate text-sm font-bold text-slate-900 sm:text-base dark:text-white">
              {currentBreadcrumb}
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openPublicRoute}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{t(lang, 'publicPreview')}</span>
            </button>
            <button
              type="button"
              onClick={toggleLang}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lang === 'bn' ? 'EN' : 'বাংলা'}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={syncData}
              disabled={loadingData}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-60 dark:bg-teal-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span>{loadingData ? t(lang, 'syncing') : t(lang, 'syncNow')}</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">
          {toastMsg && (
            <div className="mb-4 rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-medium text-teal-800 dark:border-teal-900/60 dark:bg-teal-950/60 dark:text-teal-200">
              {toastMsg}
            </div>
          )}

          {activeNav === 'settings' || gasNotConfigured || !bundle ? (
            loadingData && !gasNotConfigured ? (
              <div className="space-y-4">
                <div className="h-28 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
                <div className="h-64 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
              </div>
            ) : (
              <SetupAssistant
                lang={lang}
                missingEnv={missingEnv}
                connectionError={gasError}
                onConnected={syncData}
              />
            )
          ) : (
            <>
              {activeNav === 'overview' && (
                <OverviewView
                  lang={lang}
                  bundle={bundle}
                  displayCurrency={displayCurrency}
                  onNavigate={setActiveNav}
                  onToggleHabitToday={(habitId) =>
                    handleToggleHabitLog(habitId, new Date().toISOString().slice(0, 10))
                  }
                  onCreateWorkspace={() => openNewWorkspaceModal(sidebarGroups[0]?.slug || 'life')}
                />
              )}

              {activeNav === 'discipline' && (
                <DisciplineView
                  lang={lang}
                  bundle={bundle}
                  saving={saving}
                  onUpsertRow={handleUpsertRow}
                  onDeleteRow={handleDeleteRow}
                  onToggleHabitLog={handleToggleHabitLog}
                />
              )}

              {activeNav === 'finance' && (
                <FinanceView
                  lang={lang}
                  bundle={bundle}
                  displayCurrency={displayCurrency}
                  saving={saving}
                  onChangeCurrency={setDisplayCurrency}
                  onUpsertRow={handleUpsertRow}
                  onDeleteRow={handleDeleteRow}
                  onUpdateConfig={handleUpdateConfig}
                />
              )}

              {activeNav === 'media' && (
                <MediaVaultView
                  lang={lang}
                  bundle={bundle}
                  saving={saving}
                  onUploadMedia={handleUploadMedia}
                  onDeleteMedia={handleDeleteMedia}
                />
              )}

              {activeNav === 'public_hub' && (
                <PublicSocialHubView
                  lang={lang}
                  bundle={bundle}
                  saving={saving}
                  onUpdatePublicProfile={handleUpdatePublicProfile}
                  onUpsertRow={handleUpsertRow}
                  onDeleteRow={handleDeleteRow}
                  onOpenPublicPreview={openPublicRoute}
                />
              )}

              {selectedWorkspace && (
                <DynamicDomainView
                  lang={lang}
                  workspace={selectedWorkspace}
                  groups={sidebarGroups}
                  fields={bundle.schemas.filter((s) => s.workspace_id === selectedWorkspace.id)}
                  records={bundle.domainRecords[selectedWorkspace.id] || []}
                  saving={saving}
                  onUpsertRow={handleUpsertRow}
                  onDeleteRow={handleDeleteRow}
                  onSaveSchemaField={handleSaveSchemaField}
                  onDeleteSchemaField={handleDeleteSchemaField}
                  onUpdateWorkspace={handleUpdateWorkspace}
                  onArchiveWorkspace={handleArchiveWorkspace}
                />
              )}
            </>
          )}
        </main>
      </div>

      {showWorkspaceModal && (
        <WorkspaceModal
          lang={lang}
          saving={saving}
          groups={sidebarGroups}
          defaultCategory={workspaceDefaultCategory}
          onClose={() => setShowWorkspaceModal(false)}
          onCreate={handleCreateWorkspace}
        />
      )}

      {showGroupModal && (
        <SidebarGroupModal
          lang={lang}
          saving={saving}
          groups={sidebarGroups}
          workspaces={activeWorkspaces}
          onClose={() => setShowGroupModal(false)}
          onSaveGroup={(grp) => handleUpsertRow('_Sidebar_Groups', grp)}
          onDeleteGroup={(id) => handleDeleteRow('_Sidebar_Groups', id)}
        />
      )}
    </div>
  );
}
