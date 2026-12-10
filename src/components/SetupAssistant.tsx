import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, RefreshCw, Terminal } from 'lucide-react';
import { callGas, fetchAppsScriptTemplate } from '../lib/api';
import type { LangMode } from '../types/lifeos';

interface SetupAssistantProps {
  lang: LangMode;
  missingEnv: string[];
  connectionError?: string;
  onConnected: () => void;
}

export const SetupAssistant: React.FC<SetupAssistantProps> = ({
  lang,
  missingEnv,
  connectionError,
  onConnected,
}) => {
  const [scriptCode, setScriptCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [testing, setTesting] = useState(false);
  const [pingResult, setPingResult] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    fetchAppsScriptTemplate().then((res) => {
      if (res.ok && res.code) {
        setScriptCode(res.code);
      }
    });
  }, []);

  const handleCopy = async () => {
    if (!scriptCode) return;
    try {
      await navigator.clipboard.writeText(scriptCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownload = () => {
    if (!scriptCode) return;
    const blob = new Blob([scriptCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Code.gs';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setPingResult(null);
    try {
      const res = await callGas<{ spreadsheetName?: string; sheetCount?: number }>('ping');
      if (res.ok) {
        setPingResult({
          ok: true,
          msg:
            lang === 'bn'
              ? `সংযোগ সফল! স্প্রেডশিট পাওয়া গেছে। ডাটা লোড হচ্ছে...`
              : `Connected successfully! Loading workspace data...`,
        });
        setTimeout(() => onConnected(), 500);
      } else {
        setPingResult({
          ok: false,
          msg: res.error || (lang === 'bn' ? 'সংযোগ ব্যর্থ হয়েছে।' : 'Connection failed.'),
        });
      }
    } catch {
      setPingResult({
        ok: false,
        msg: lang === 'bn' ? 'নেটওয়ার্ক ত্রুটি।' : 'Network error.',
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {lang === 'bn'
                ? 'অটোমেটেড Google Sheet ও Drive সেটআপ গাইড'
                : 'Automated Google Sheet & Drive Setup Guide'}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {lang === 'bn'
                ? 'এই সিস্টেমে কোনো হার্ডকোডেড বা ডামি ডাটা নেই। আপনার নিজের ফ্রেশ Google Sheet এবং Apps Script যুক্ত করলেই সব ট্যাব, কলাম এবং ড্রাইভ ফোল্ডার অটোমেটিক তৈরি হয়ে যাবে।'
                : 'This system contains zero hardcoded or dummy data. Connect your Google Sheet and Apps Script Web App to auto-provision all tabs, schemas, and Drive folders.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleTestConnection}
            disabled={testing}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:opacity-60 dark:bg-teal-600 dark:hover:bg-teal-500 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${testing ? 'animate-spin' : ''}`} />
            <span>
              {testing
                ? lang === 'bn'
                  ? 'যাচাই হচ্ছে...'
                  : 'Testing...'
                : lang === 'bn'
                  ? 'সংযোগ যাচাই ও সিঙ্ক করুন'
                  : 'Test Connection & Sync'}
            </span>
          </button>
        </div>

        {(missingEnv.length > 0 || connectionError || pingResult) && (
          <div className="mt-5 space-y-2">
            {missingEnv.length > 0 && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
                <strong>
                  {lang === 'bn'
                    ? 'সার্ভার এনভায়রনমেন্ট ভ্যারিয়েবল অনুপস্থিত: '
                    : 'Missing Server Environment Variables: '}
                </strong>
                <span className="font-mono">{missingEnv.join(', ')}</span>
              </div>
            )}
            {connectionError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
                {connectionError}
              </div>
            )}
            {pingResult && (
              <div
                className={`rounded-lg border px-4 py-3 text-xs font-medium ${
                  pingResult.ok
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200'
                    : 'border-red-200 bg-red-50 text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200'
                }`}
              >
                {pingResult.msg}
              </div>
            )}
          </div>
        )}

        <ol className="mt-6 space-y-3 text-sm text-slate-700 dark:text-slate-300">
          <li>
            <strong className="text-slate-900 dark:text-white">
              {lang === 'bn' ? 'ধাপ ১:' : 'Step 1:'}
            </strong>{' '}
            {lang === 'bn'
              ? 'আপনার ফ্রেশ Google অ্যাকাউন্টে একটি নতুন খালি Google Sheet তৈরি করুন এবং মেনু থেকে Extensions -> Apps Script খুলুন।'
              : 'Create a blank Google Sheet in your Google account and open Extensions -> Apps Script.'}
          </li>
          <li>
            <strong className="text-slate-900 dark:text-white">
              {lang === 'bn' ? 'ধাপ ২:' : 'Step 2:'}
            </strong>{' '}
            {lang === 'bn'
              ? 'নিচের Code.gs কোডটি কপি করে Apps Script এডিটরে পেস্ট ও সেভ করুন, তারপর setupSystem ফাংশনটি Run করুন এবং পারমিশন Allow করুন।'
              : 'Copy the Code.gs template below into the Apps Script editor, save it, run the setupSystem function, and approve permissions.'}
          </li>
          <li>
            <strong className="text-slate-900 dark:text-white">
              {lang === 'bn' ? 'ধাপ ৩:' : 'Step 3:'}
            </strong>{' '}
            {lang === 'bn'
              ? 'Execution Log থেকে স্বয়ংক্রিয়ভাবে তৈরি হওয়া APPS_SCRIPT_SECRET কপি করে রাখুন। এরপর Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone) দিয়ে Web App URL নিন।'
              : 'Copy the generated APPS_SCRIPT_SECRET from the Execution Log. Then Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone) to get your Web App URL.'}
          </li>
          <li>
            <strong className="text-slate-900 dark:text-white">
              {lang === 'bn' ? 'ধাপ ৪:' : 'Step 4:'}
            </strong>{' '}
            {lang === 'bn'
              ? 'AI Studio Settings/Secrets বা Vercel Environment Variables-এ APPS_SCRIPT_URL, APPS_SCRIPT_SECRET এবং ADMIN_PASSWORD সেট করে রিলোড করুন।'
              : 'Set APPS_SCRIPT_URL, APPS_SCRIPT_SECRET, and ADMIN_PASSWORD in AI Studio Secrets or Vercel Environment Variables.'}
          </li>
        </ol>
      </div>

      {/* Code.gs viewer */}
      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <Terminal className="h-4 w-4 text-teal-600 dark:text-teal-400" />
            <span className="font-mono">apps-script/Code.gs</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? (lang === 'bn' ? 'কপি হয়েছে' : 'Copied') : lang === 'bn' ? 'কোড কপি করুন' : 'Copy Code'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'ডাউনলোড Code.gs' : 'Download Code.gs'}</span>
            </button>
          </div>
        </div>
        <pre className="max-h-96 overflow-auto p-5 font-mono text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          {scriptCode || 'Loading apps-script/Code.gs...'}
        </pre>
      </div>
    </div>
  );
};
