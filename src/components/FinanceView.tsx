import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { pickLabel } from '../i18n/translations';
import type {
  FinanceAccount,
  FinanceBudget,
  FinanceLedgerEntry,
  FinancePortfolioItem,
  LangMode,
  LifeOSBundle,
} from '../types/lifeos';

interface FinanceViewProps {
  lang: LangMode;
  bundle: LifeOSBundle;
  displayCurrency: 'BDT' | 'USD';
  saving: boolean;
  onChangeCurrency: (curr: 'BDT' | 'USD') => void;
  onUpsertRow: (sheetName: string, row: Record<string, unknown>) => Promise<boolean>;
  onDeleteRow: (sheetName: string, id: string) => Promise<boolean>;
  onUpdateConfig: (updates: Record<string, string>) => Promise<boolean>;
}

type FinanceTab = 'ledger' | 'accounts' | 'budgets' | 'portfolio';

export const FinanceView: React.FC<FinanceViewProps> = ({
  lang,
  bundle,
  displayCurrency,
  saving,
  onChangeCurrency,
  onUpsertRow,
  onDeleteRow,
  onUpdateConfig,
}) => {
  const [activeTab, setActiveTab] = useState<FinanceTab>('ledger');
  const [filterWorkspace, setFilterWorkspace] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const usdRate = Number(bundle.config.usd_to_bdt_rate) || 120;
  const [rateInput, setRateInput] = useState(String(usdRate));

  // Account Form
  const [showAccForm, setShowAccForm] = useState(false);
  const [accName, setAccName] = useState('');
  const [accType, setAccType] = useState('bank');
  const defaultWs = bundle.workspaces[0]?.id || 'general';
  const [accWs, setAccWs] = useState(defaultWs);
  const [accCurrency, setAccCurrency] = useState<'BDT' | 'USD'>('BDT');
  const [accOpening, setAccOpening] = useState('0');

  // Ledger Form
  const [showTxForm, setShowTxForm] = useState(false);
  const [txDate, setTxDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [txType, setTxType] = useState<'income' | 'expense' | 'transfer'>('expense');
  const [txAccount, setTxAccount] = useState('');
  const [txToAccount, setTxToAccount] = useState('');
  const [txWs, setTxWs] = useState(defaultWs);
  const [txCategory, setTxCategory] = useState('');
  const [txAmount, setTxAmount] = useState('');
  const [txCurrency, setTxCurrency] = useState<'BDT' | 'USD'>('BDT');
  const [txDesc, setTxDesc] = useState('');

  // Budget Form
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [bdgMonth, setBdgMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [bdgWs, setBdgWs] = useState(defaultWs);
  const [bdgCategory, setBdgCategory] = useState('');
  const [bdgLimit, setBdgLimit] = useState('');
  const [bdgCurrency, setBdgCurrency] = useState<'BDT' | 'USD'>('BDT');

  // Portfolio Form
  const [showPortForm, setShowPortForm] = useState(false);
  const [portClass, setPortClass] = useState<'asset' | 'liability' | 'loan' | 'investment'>('asset');
  const [portName, setPortName] = useState('');
  const [portWs, setPortWs] = useState(defaultWs);
  const [portCurr, setPortCurr] = useState<'BDT' | 'USD'>('BDT');
  const [portPrincipal, setPortPrincipal] = useState('');
  const [portCurrent, setPortCurrent] = useState('');
  const [portRate, setPortRate] = useState('');
  const [portDue, setPortDue] = useState('');

  const convert = (amount: number, fromCurr: string): number => {
    if (fromCurr === displayCurrency) return amount;
    if (fromCurr === 'USD' && displayCurrency === 'BDT') return amount * usdRate;
    if (fromCurr === 'BDT' && displayCurrency === 'USD') return amount / usdRate;
    return amount;
  };

  const fmt = (amount: number, curr = displayCurrency): string => {
    const sym = curr === 'BDT' ? '৳' : '$';
    return `${sym}${amount.toLocaleString(undefined, {
      minimumFractionDigits: curr === 'USD' ? 2 : 0,
      maximumFractionDigits: curr === 'USD' ? 2 : 0,
    })}`;
  };

  // Compute live account balances
  const accountBalanceMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const acc of bundle.accounts) {
      map.set(acc.id, Number(acc.opening_balance) || 0);
    }
    for (const tx of bundle.ledger) {
      const amt = Number(tx.amount) || 0;
      if (tx.tx_type === 'income') {
        map.set(tx.account_id, (map.get(tx.account_id) || 0) + amt);
      } else if (tx.tx_type === 'expense') {
        map.set(tx.account_id, (map.get(tx.account_id) || 0) - amt);
      } else if (tx.tx_type === 'transfer') {
        map.set(tx.account_id, (map.get(tx.account_id) || 0) - amt);
        if (tx.to_account_id) {
          map.set(tx.to_account_id, (map.get(tx.to_account_id) || 0) + amt);
        }
      }
    }
    return map;
  }, [bundle.accounts, bundle.ledger]);

  const metrics = useMemo(() => {
    let liquid = 0;
    for (const acc of bundle.accounts) {
      if (acc.status === 'archived') continue;
      if (filterWorkspace !== 'all' && acc.workspace_id !== filterWorkspace) continue;
      liquid += convert(accountBalanceMap.get(acc.id) || 0, acc.currency || 'BDT');
    }

    let totalIncome = 0;
    let totalExpense = 0;
    for (const tx of bundle.ledger) {
      if (filterWorkspace !== 'all' && tx.workspace_id !== filterWorkspace) continue;
      const v = convert(Number(tx.amount) || 0, tx.currency || 'BDT');
      if (tx.tx_type === 'income') totalIncome += v;
      if (tx.tx_type === 'expense') totalExpense += v;
    }

    let assets = 0;
    let liabilities = 0;
    for (const item of bundle.portfolio) {
      if (item.status === 'settled') continue;
      if (filterWorkspace !== 'all' && item.workspace_id !== filterWorkspace) continue;
      const v = convert(Number(item.current_value) || 0, item.currency || 'BDT');
      if (item.asset_class === 'asset' || item.asset_class === 'investment') assets += v;
      else liabilities += v;
    }

    return {
      liquid,
      totalIncome,
      totalExpense,
      netWorth: liquid + assets - liabilities,
    };
  }, [bundle.accounts, bundle.ledger, bundle.portfolio, accountBalanceMap, filterWorkspace, displayCurrency, usdRate]);

  const filteredLedger = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bundle.ledger
      .filter((tx) => {
        if (filterWorkspace !== 'all' && tx.workspace_id !== filterWorkspace) return false;
        if (!q) return true;
        return (
          String(tx.category).toLowerCase().includes(q) ||
          String(tx.description).toLowerCase().includes(q)
        );
      })
      .sort((a, b) => String(b.tx_date).localeCompare(String(a.tx_date)));
  }, [bundle.ledger, filterWorkspace, searchQuery]);

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accName.trim()) return;
    const ok = await onUpsertRow('Finance_Accounts', {
      name: accName.trim(),
      account_type: accType,
      workspace_id: accWs,
      currency: accCurrency,
      opening_balance: Number(accOpening) || 0,
      status: 'active',
    } satisfies Partial<FinanceAccount>);
    if (ok) {
      setAccName('');
      setAccOpening('0');
      setShowAccForm(false);
    }
  };

  const handleCreateTx = async (e: React.FormEvent) => {
    e.preventDefault();
    const acctId = txAccount || bundle.accounts[0]?.id || '';
    if (!acctId || !txAmount) return;
    const ok = await onUpsertRow('Finance_Ledger', {
      tx_date: txDate,
      tx_type: txType,
      account_id: acctId,
      to_account_id: txType === 'transfer' ? txToAccount : '',
      workspace_id: txWs,
      category: txCategory.trim() || (txType === 'transfer' ? 'Transfer' : 'General'),
      amount: Number(txAmount) || 0,
      currency: txCurrency,
      exchange_rate: usdRate,
      description: txDesc.trim(),
    } satisfies Partial<FinanceLedgerEntry>);
    if (ok) {
      setTxCategory('');
      setTxAmount('');
      setTxDesc('');
      setShowTxForm(false);
    }
  };

  const handleCreateBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bdgCategory.trim() || !bdgLimit) return;
    const ok = await onUpsertRow('Finance_Budgets', {
      month_key: bdgMonth,
      workspace_id: bdgWs,
      category: bdgCategory.trim(),
      limit_amount: Number(bdgLimit) || 0,
      currency: bdgCurrency,
    } satisfies Partial<FinanceBudget>);
    if (ok) {
      setBdgCategory('');
      setBdgLimit('');
      setShowBudgetForm(false);
    }
  };

  const handleCreatePortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!portName.trim()) return;
    const ok = await onUpsertRow('Finance_Portfolio', {
      asset_class: portClass,
      name: portName.trim(),
      workspace_id: portWs,
      currency: portCurr,
      principal_amount: Number(portPrincipal) || 0,
      current_value: Number(portCurrent || portPrincipal) || 0,
      interest_or_return_pct: Number(portRate) || 0,
      due_date: portDue,
      status: 'active',
    } satisfies Partial<FinancePortfolioItem>);
    if (ok) {
      setPortName('');
      setPortPrincipal('');
      setPortCurrent('');
      setPortRate('');
      setPortDue('');
      setShowPortForm(false);
    }
  };

  const getAccountName = (id: string) =>
    bundle.accounts.find((a) => a.id === id)?.name || id;

  const getWorkspaceName = (id: string) => {
    const ws = bundle.workspaces.find((w) => w.id === id);
    return ws ? pickLabel(lang, ws.name_bn, ws.name_en) : id;
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar: Workspace Filter + Currency Switch + Exchange Rate */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={filterWorkspace}
            onChange={(e) => setFilterWorkspace(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="all">
              {lang === 'bn' ? 'সকল অ্যাকাউন্ট (পার্সোনাল + বিজনেস)' : 'All Workspaces (Personal + Business)'}
            </option>
            {bundle.workspaces.map((w) => (
              <option key={w.id} value={w.id}>
                {pickLabel(lang, w.name_bn, w.name_en)}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-900">
            {(['BDT', 'USD'] as const).map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => onChangeCurrency(curr)}
                className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold cursor-pointer ${
                  displayCurrency === curr
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {curr}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">1 USD =</span>
          <input
            type="number"
            value={rateInput}
            onChange={(e) => setRateInput(e.target.value)}
            className="w-20 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
          />
          <span className="text-slate-500 dark:text-slate-400">BDT</span>
          <button
            type="button"
            onClick={() => onUpdateConfig({ usd_to_bdt_rate: rateInput })}
            className="rounded-lg border border-slate-300 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            {lang === 'bn' ? 'আপডেট' : 'Set'}
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn' ? 'তরল ব্যালেন্স' : 'Liquid Balance'}
          </p>
          <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
            {fmt(metrics.liquid)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn' ? 'মোট আয়' : 'Total Income'}
          </p>
          <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {fmt(metrics.totalIncome)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn' ? 'মোট ব্যয়' : 'Total Expense'}
          </p>
          <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-red-600 dark:text-red-400">
            {fmt(metrics.totalExpense)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn' ? 'নিট সম্পদ (Net Worth)' : 'Net Worth'}
          </p>
          <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
            {fmt(metrics.netWorth)}
          </p>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
        {(
          [
            { id: 'ledger', bn: 'আয়-ব্যয় ও ক্যাশফ্লো', en: 'Ledger & Cashflow' },
            { id: 'accounts', bn: 'পার্সোনাল ও বিজনেস অ্যাকাউন্ট', en: 'Accounts' },
            { id: 'budgets', bn: 'মাসিক বাজেট', en: 'Budgets' },
            { id: 'portfolio', bn: 'সম্পদ, দায় ও বিনিয়োগ', en: 'Assets, Loans & Investments' },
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

      {/* TAB 1: LEDGER */}
      {activeTab === 'ledger' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={lang === 'bn' ? 'ক্যাটাগরি বা বিবরণ খুঁজুন...' : 'Search category or notes...'}
              className="w-full max-w-xs rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
            <button
              type="button"
              onClick={() => setShowTxForm(!showTxForm)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'নতুন লেনদেন' : 'Record Transaction'}</span>
            </button>
          </div>

          {showTxForm && (
            <form
              onSubmit={handleCreateTx}
              className="mb-6 grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <label className="mb-1 block text-xs font-medium">{lang === 'bn' ? 'তারিখ' : 'Date'}</label>
                <input
                  type="date"
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">{lang === 'bn' ? 'ধরন' : 'Type'}</label>
                <select
                  value={txType}
                  onChange={(e) => setTxType(e.target.value as 'income' | 'expense' | 'transfer')}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="expense">{lang === 'bn' ? 'ব্যয় (Expense)' : 'Expense'}</option>
                  <option value="income">{lang === 'bn' ? 'আয় (Income)' : 'Income'}</option>
                  <option value="transfer">{lang === 'bn' ? 'ট্রান্সফার (Transfer)' : 'Transfer'}</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  {lang === 'bn' ? 'ওয়ার্কস্পেস' : 'Workspace'}
                </label>
                <select
                  value={txWs}
                  onChange={(e) => setTxWs(e.target.value)}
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
                  {lang === 'bn' ? 'অ্যাকাউন্ট' : 'Account'}
                </label>
                <select
                  required
                  value={txAccount || bundle.accounts[0]?.id || ''}
                  onChange={(e) => setTxAccount(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  {bundle.accounts.length === 0 ? (
                    <option value="">
                      {lang === 'bn' ? 'আগে একটি অ্যাকাউন্ট তৈরি করুন' : 'Create an account first'}
                    </option>
                  ) : (
                    bundle.accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.currency})
                      </option>
                    ))
                  )}
                </select>
              </div>

              {txType === 'transfer' && (
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    {lang === 'bn' ? 'প্রাপক অ্যাকাউন্ট' : 'To Account'}
                  </label>
                  <select
                    value={txToAccount}
                    onChange={(e) => setTxToAccount(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="">Select</option>
                    {bundle.accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.currency})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium">
                  {lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}
                </label>
                <input
                  type="text"
                  value={txCategory}
                  onChange={(e) => setTxCategory(e.target.value)}
                  placeholder="e.g., Salary, Rent, Ads"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    {lang === 'bn' ? 'পরিমাণ' : 'Amount'}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={txAmount}
                    onChange={(e) => setTxAmount(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    {lang === 'bn' ? 'মুদ্রা' : 'Currency'}
                  </label>
                  <select
                    value={txCurrency}
                    onChange={(e) => setTxCurrency(e.target.value as 'BDT' | 'USD')}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="BDT">BDT</option>
                    <option value="USD">USD</option>
                  </select>
                </div>
              </div>

              <div className="sm:col-span-3">
                <label className="mb-1 block text-xs font-medium">
                  {lang === 'bn' ? 'বিবরণ' : 'Description'}
                </label>
                <input
                  type="text"
                  value={txDesc}
                  onChange={(e) => setTxDesc(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>

              <div className="flex justify-end gap-2 sm:col-span-3">
                <button
                  type="button"
                  onClick={() => setShowTxForm(false)}
                  className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium dark:border-slate-700 cursor-pointer"
                >
                  {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={saving || bundle.accounts.length === 0}
                  className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-50 cursor-pointer"
                >
                  {lang === 'bn' ? 'সংরক্ষণ করুন' : 'Save Entry'}
                </button>
              </div>
            </form>
          )}

          {filteredLedger.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-10 text-center dark:border-slate-800">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {bundle.accounts.length === 0
                  ? lang === 'bn'
                    ? 'প্রথমে "পার্সোনাল ও বিজনেস অ্যাকাউন্ট" ট্যাব থেকে একটি অ্যাকাউন্ট তৈরি করুন।'
                    : 'Create an account in the Accounts tab before recording transactions.'
                  : lang === 'bn'
                    ? 'কোনো লেনদেন এখনো যুক্ত করা হয়নি।'
                    : 'No transactions logged yet.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2.5 pr-4">{lang === 'bn' ? 'তারিখ' : 'Date'}</th>
                    <th className="py-2.5 pr-4">{lang === 'bn' ? 'ক্যাটাগরি ও বিবরণ' : 'Category & Notes'}</th>
                    <th className="py-2.5 pr-4">{lang === 'bn' ? 'অ্যাকাউন্ট / ওয়ার্কস্পেস' : 'Account / Workspace'}</th>
                    <th className="py-2.5 pr-4 text-right">{lang === 'bn' ? 'পরিমাণ' : 'Amount'}</th>
                    <th className="py-2.5 text-right">{lang === 'bn' ? 'মুছুন' : 'Del'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredLedger.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/50">
                      <td className="py-3 pr-4 font-mono text-xs text-slate-500 dark:text-slate-400">
                        {String(tx.tx_date).slice(0, 10)}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-900 dark:text-slate-100">
                          {tx.category}
                        </p>
                        {tx.description && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {tx.description}
                          </p>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-600 dark:text-slate-300">
                        {getAccountName(tx.account_id)} · {getWorkspaceName(tx.workspace_id)}
                      </td>
                      <td
                        className={`py-3 pr-4 text-right font-mono text-sm font-semibold tabular-nums ${
                          tx.tx_type === 'income'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : tx.tx_type === 'expense'
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {tx.tx_type === 'income' ? '+' : tx.tx_type === 'expense' ? '-' : ''}
                        {fmt(Number(tx.amount) || 0, (tx.currency as 'BDT' | 'USD') || 'BDT')}
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteRow('Finance_Ledger', tx.id)}
                          className="rounded p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ACCOUNTS */}
      {activeTab === 'accounts' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'bn' ? 'পার্সোনাল ও বিজনেস অ্যাকাউন্টসমূহ' : 'Personal & Business Accounts'}
            </h2>
            <button
              type="button"
              onClick={() => setShowAccForm(!showAccForm)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'নতুন অ্যাকাউন্ট' : 'Add Account'}</span>
            </button>
          </div>

          {showAccForm && (
            <form
              onSubmit={handleCreateAccount}
              className="mb-6 grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <label className="mb-1 block text-xs font-medium">{lang === 'bn' ? 'অ্যাকাউন্টের নাম' : 'Account Name'}</label>
                <input
                  type="text"
                  required
                  value={accName}
                  onChange={(e) => setAccName(e.target.value)}
                  placeholder="e.g., City Bank Personal, bKash, Business Cash"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">{lang === 'bn' ? 'ধরন' : 'Type'}</label>
                <select
                  value={accType}
                  onChange={(e) => setAccType(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="bank">Bank</option>
                  <option value="mobile_banking">Mobile Banking</option>
                  <option value="cash">Cash</option>
                  <option value="business_wallet">Business Wallet</option>
                  <option value="investment">Investment</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">{lang === 'bn' ? 'ওয়ার্কস্পেস' : 'Workspace'}</label>
                <select
                  value={accWs}
                  onChange={(e) => setAccWs(e.target.value)}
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
                <label className="mb-1 block text-xs font-medium">{lang === 'bn' ? 'মুদ্রা' : 'Currency'}</label>
                <select
                  value={accCurrency}
                  onChange={(e) => setAccCurrency(e.target.value as 'BDT' | 'USD')}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="BDT">BDT</option>
                  <option value="USD">USD</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">{lang === 'bn' ? 'প্রারম্ভিক ব্যালেন্স' : 'Opening Balance'}</label>
                <input
                  type="number"
                  step="0.01"
                  value={accOpening}
                  onChange={(e) => setAccOpening(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <div className="flex items-end justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAccForm(false)}
                  className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium dark:border-slate-700 cursor-pointer"
                >
                  {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
                >
                  {lang === 'bn' ? 'অ্যাকাউন্ট যোগ করুন' : 'Create Account'}
                </button>
              </div>
            </form>
          )}

          {bundle.accounts.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-10 text-center dark:border-slate-800">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {lang === 'bn'
                  ? 'এখনো কোনো অ্যাকাউন্ট তৈরি করা হয়নি।'
                  : 'No financial accounts added yet.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {bundle.accounts.map((acc) => {
                const bal = accountBalanceMap.get(acc.id) || 0;
                return (
                  <div
                    key={acc.id}
                    className="rounded-lg border border-slate-200 p-4 dark:border-slate-800"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          {acc.name}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {acc.account_type} · {getWorkspaceName(acc.workspace_id)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteRow('Finance_Accounts', acc.id)}
                        className="rounded p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-4 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                      {fmt(bal, (acc.currency as 'BDT' | 'USD') || 'BDT')}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: BUDGETS */}
      {activeTab === 'budgets' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'bn' ? 'মাসিক বাজেট ও ক্যাটাগরি লিমিট' : 'Monthly Category Budgets'}
            </h2>
            <button
              type="button"
              onClick={() => setShowBudgetForm(!showBudgetForm)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'নতুন বাজেট' : 'Add Budget'}</span>
            </button>
          </div>

          {showBudgetForm && (
            <form
              onSubmit={handleCreateBudget}
              className="mb-6 grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-5 dark:border-slate-800 dark:bg-slate-900"
            >
              <input
                type="month"
                value={bdgMonth}
                onChange={(e) => setBdgMonth(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <select
                value={bdgWs}
                onChange={(e) => setBdgWs(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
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
              <input
                type="text"
                required
                value={bdgCategory}
                onChange={(e) => setBdgCategory(e.target.value)}
                placeholder="Category"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                type="number"
                required
                value={bdgLimit}
                onChange={(e) => setBdgLimit(e.target.value)}
                placeholder="Limit"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <div className="flex gap-2">
                <select
                  value={bdgCurrency}
                  onChange={(e) => setBdgCurrency(e.target.value as 'BDT' | 'USD')}
                  className="rounded-lg border border-slate-300 bg-white px-2 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="BDT">BDT</option>
                  <option value="USD">USD</option>
                </select>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {lang === 'bn' ? 'সেভ' : 'Save'}
                </button>
              </div>
            </form>
          )}

          {bundle.budgets.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-10 text-center dark:border-slate-800">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {lang === 'bn' ? 'কোনো মাসিক বাজেট সেট করা হয়নি।' : 'No monthly budgets set yet.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {bundle.budgets.map((bdg) => {
                const spent = bundle.ledger
                  .filter(
                    (tx) =>
                      tx.tx_type === 'expense' &&
                      String(tx.tx_date).startsWith(bdg.month_key) &&
                      tx.workspace_id === bdg.workspace_id &&
                      String(tx.category).toLowerCase() === String(bdg.category).toLowerCase(),
                  )
                  .reduce((sum, tx) => sum + (Number(tx.amount) || 0), 0);
                const limit = Number(bdg.limit_amount) || 1;
                const pct = Math.min(100, Math.round((spent / limit) * 100));
                const over = spent > limit;

                return (
                  <div
                    key={bdg.id}
                    className="rounded-lg border border-slate-200 p-4 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between text-sm">
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {bdg.category}
                        </span>{' '}
                        <span className="text-xs text-slate-500">
                          · {bdg.month_key} · {getWorkspaceName(bdg.workspace_id)}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs tabular-nums">
                          {fmt(spent, bdg.currency as 'BDT' | 'USD')} /{' '}
                          {fmt(limit, bdg.currency as 'BDT' | 'USD')}{' '}
                          <span className={over ? 'text-red-600' : 'text-emerald-600'}>
                            ({over ? 'Over' : `${pct}%`})
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteRow('Finance_Budgets', bdg.id)}
                          className="text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <svg viewBox="0 0 100 4" preserveAspectRatio="none" className="h-full w-full">
                        <rect
                          x="0"
                          y="0"
                          width={pct}
                          height="4"
                          fill={over ? '#dc2626' : pct > 80 ? '#d97706' : '#16a34a'}
                        />
                      </svg>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PORTFOLIO (ASSETS / LIABILITIES / LOANS / INVESTMENTS) */}
      {activeTab === 'portfolio' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {lang === 'bn'
                ? 'সম্পদ, দায়, ঋণ ও বিনিয়োগ পোর্টফোলিও'
                : 'Assets, Liabilities, Loans & Investments'}
            </h2>
            <button
              type="button"
              onClick={() => setShowPortForm(!showPortForm)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'নতুন আইটেম' : 'Add Portfolio Item'}</span>
            </button>
          </div>

          {showPortForm && (
            <form
              onSubmit={handleCreatePortfolio}
              className="mb-6 grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900"
            >
              <select
                value={portClass}
                onChange={(e) =>
                  setPortClass(e.target.value as 'asset' | 'liability' | 'loan' | 'investment')
                }
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="asset">{lang === 'bn' ? 'সম্পদ (Asset)' : 'Asset'}</option>
                <option value="investment">{lang === 'bn' ? 'বিনিয়োগ (Investment)' : 'Investment'}</option>
                <option value="loan">{lang === 'bn' ? 'ঋণ (Loan)' : 'Loan'}</option>
                <option value="liability">{lang === 'bn' ? 'দায় (Liability)' : 'Liability'}</option>
              </select>
              <input
                type="text"
                required
                value={portName}
                onChange={(e) => setPortName(e.target.value)}
                placeholder={lang === 'bn' ? 'নাম (যেমন: জমি, স্টক, ব্যাংক ঋণ)' : 'Item name'}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <select
                value={portWs}
                onChange={(e) => setPortWs(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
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
              <input
                type="number"
                value={portPrincipal}
                onChange={(e) => setPortPrincipal(e.target.value)}
                placeholder={lang === 'bn' ? 'মূল পরিমাণ' : 'Principal amount'}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <input
                type="number"
                value={portCurrent}
                onChange={(e) => setPortCurrent(e.target.value)}
                placeholder={lang === 'bn' ? 'বর্তমান মূল্য' : 'Current value'}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <div className="flex gap-2">
                <select
                  value={portCurr}
                  onChange={(e) => setPortCurr(e.target.value as 'BDT' | 'USD')}
                  className="rounded-lg border border-slate-300 bg-white px-2 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
                >
                  <option value="BDT">BDT</option>
                  <option value="USD">USD</option>
                </select>
                <input
                  type="number"
                  step="0.1"
                  value={portRate}
                  onChange={(e) => setPortRate(e.target.value)}
                  placeholder="Return/Int %"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <input
                type="date"
                value={portDue}
                onChange={(e) => setPortDue(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
              />
              <div className="flex justify-end gap-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setShowPortForm(false)}
                  className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium dark:border-slate-700 cursor-pointer"
                >
                  {lang === 'bn' ? 'বাতিল' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {lang === 'bn' ? 'সংরক্ষণ করুন' : 'Save Item'}
                </button>
              </div>
            </form>
          )}

          {bundle.portfolio.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-10 text-center dark:border-slate-800">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {lang === 'bn'
                  ? 'এখনো কোনো সম্পদ, ঋণ বা বিনিয়োগ যোগ করা হয়নি।'
                  : 'No assets, loans, or investments logged yet.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2.5 pr-4">{lang === 'bn' ? 'শ্রেণি' : 'Class'}</th>
                    <th className="py-2.5 pr-4">{lang === 'bn' ? 'নাম' : 'Name'}</th>
                    <th className="py-2.5 pr-4 text-right">{lang === 'bn' ? 'মূল' : 'Principal'}</th>
                    <th className="py-2.5 pr-4 text-right">{lang === 'bn' ? 'বর্তমান মূল্য' : 'Current Value'}</th>
                    <th className="py-2.5 pr-4 text-right">%</th>
                    <th className="py-2.5 text-right">{lang === 'bn' ? 'মুছুন' : 'Del'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {bundle.portfolio.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 pr-4 text-xs font-medium uppercase text-slate-500">
                        {item.asset_class}
                      </td>
                      <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                        {item.name}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums">
                        {fmt(Number(item.principal_amount) || 0, item.currency as 'BDT' | 'USD')}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono font-semibold tabular-nums">
                        {fmt(Number(item.current_value) || 0, item.currency as 'BDT' | 'USD')}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono text-xs tabular-nums">
                        {item.interest_or_return_pct || 0}%
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteRow('Finance_Portfolio', item.id)}
                          className="rounded p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
