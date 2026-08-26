import React, { useState, useEffect, useMemo } from 'react';
import { 
  WorkDayEntry, 
  AdvanceEntry, 
  ExpenseEntry, 
  AppSettings, 
  ActiveTab,
  UserAccount,
  VoiceAssistantResponse
} from './types';
import { 
  getInitialAccounts, 
  getInitialActiveAccountId, 
  saveAccounts, 
  saveActiveAccountId, 
  getTodayDateString, 
  defaultSettings,
  createSecondAccount,
  ACCOUNT_COLORS
} from './utils/storage';
import { calculateSummary, formatCurrency } from './utils/calculations';
import { Header } from './components/Header';
import { SummaryCards } from './components/SummaryCards';
import { QuickAddBar } from './components/QuickAddBar';
import { WorkdaysTab } from './components/WorkdaysTab';
import { AdvancesTab } from './components/AdvancesTab';
import { ExpensesTab } from './components/ExpensesTab';
import { SettlementView } from './components/SettlementView';
import { 
  WorkdayModal, 
  AdvanceModal, 
  ExpenseModal, 
  SettingsModal 
} from './components/Modals';
import { AccountsModal } from './components/AccountsModal';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';
import { 
  LayoutDashboard, 
  Calendar, 
  HandCoins, 
  ReceiptText, 
  FileSpreadsheet,
  CheckCircle2,
  Mic,
  Sparkles,
  Layers,
  Plus,
  ArrowRightLeft
} from 'lucide-react';

export default function App() {
  // Accounts State
  const [accounts, setAccounts] = useState<UserAccount[]>(getInitialAccounts);
  const [activeAccountId, setActiveAccountId] = useState<string>(() => 
    getInitialActiveAccountId(accounts)
  );

  // Active Tab
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');

  // Modals state
  const [isWorkdayModalOpen, setIsWorkdayModalOpen] = useState(false);
  const [editingWorkday, setEditingWorkday] = useState<WorkDayEntry | null>(null);

  const [isAdvanceModalOpen, setIsAdvanceModalOpen] = useState(false);
  const [editingAdvance, setEditingAdvance] = useState<AdvanceEntry | null>(null);

  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<ExpenseEntry | null>(null);

  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isAccountsModalOpen, setIsAccountsModalOpen] = useState(false);
  const [isVoiceAssistantOpen, setIsVoiceAssistantOpen] = useState(false);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Active account resolution
  const activeAccount = useMemo(() => {
    const found = accounts.find((a) => a.id === activeAccountId);
    return found || accounts[0] || {
      id: 'acc-1',
      name: 'الحساب الأساسي',
      settings: defaultSettings,
      workdays: [],
      advances: [],
      expenses: [],
      createdAt: new Date().toISOString(),
    };
  }, [accounts, activeAccountId]);

  const workdays = activeAccount.workdays || [];
  const advances = activeAccount.advances || [];
  const expenses = activeAccount.expenses || [];
  const settings = activeAccount.settings || defaultSettings;

  // Persist accounts & active ID
  useEffect(() => {
    saveAccounts(accounts);
  }, [accounts]);

  useEffect(() => {
    saveActiveAccountId(activeAccountId);
  }, [activeAccountId]);

  // Show quick toast notification
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Helper to mutate active account
  const updateActiveAccount = (updater: (prev: UserAccount) => UserAccount) => {
    setAccounts((prevAccounts) =>
      prevAccounts.map((acc) => (acc.id === activeAccountId ? updater(acc) : acc))
    );
  };

  // Calculations
  const stats = calculateSummary(workdays, advances, expenses, settings);

  // Check if today is already recorded in active account
  const todayStr = getTodayDateString();
  const todayRecorded = workdays.some((w) => w.date === todayStr);

  // Quick mark today
  const handleQuickMarkToday = (hasNight: boolean) => {
    const existingIndex = workdays.findIndex((w) => w.date === todayStr);
    if (existingIndex >= 0) {
      const updated = [...workdays];
      updated[existingIndex] = {
        ...updated[existingIndex],
        worked: true,
        dayValue: 1,
        hasOvertimeNight: hasNight,
        overtimeValue: hasNight ? 0.5 : 0,
      };
      updateActiveAccount((acc) => ({ ...acc, workdays: updated }));
      showToast(hasNight ? 'تم تحديث اليوم: يومية كاملة + سهرة إضافية' : 'تم تحديث اليوم: يومية كاملة');
    } else {
      const newEntry: WorkDayEntry = {
        id: `wd-${Date.now()}`,
        date: todayStr,
        worked: true,
        dayValue: 1,
        hasOvertimeNight: hasNight,
        overtimeValue: hasNight ? 0.5 : 0,
        note: hasNight ? 'يومية + سهرة' : 'يومية عمل',
      };
      updateActiveAccount((acc) => ({ ...acc, workdays: [newEntry, ...acc.workdays] }));
      showToast(hasNight ? 'تم تسجيل اليومية مع السهرة بنجاح' : 'تم تسجيل يومية اليوم بنجاح');
    }
  };

  // Workdays CRUD
  const handleSaveWorkday = (entryData: Partial<WorkDayEntry>) => {
    if (editingWorkday) {
      updateActiveAccount((acc) => ({
        ...acc,
        workdays: acc.workdays.map((w) =>
          w.id === editingWorkday.id ? ({ ...w, ...entryData } as WorkDayEntry) : w
        ),
      }));
      showToast('تم تعديل اليومية بنجاح');
    } else {
      const newEntry: WorkDayEntry = {
        id: `wd-${Date.now()}`,
        date: entryData.date || todayStr,
        worked: entryData.worked ?? true,
        dayValue: entryData.dayValue ?? 1,
        hasOvertimeNight: entryData.hasOvertimeNight ?? false,
        overtimeValue: entryData.overtimeValue ?? 0,
        dailyRate: entryData.dailyRate,
        note: entryData.note,
      };

      const existing = workdays.find((w) => w.date === newEntry.date);
      if (existing) {
        updateActiveAccount((acc) => ({
          ...acc,
          workdays: acc.workdays.map((w) => (w.date === newEntry.date ? { ...w, ...newEntry } : w)),
        }));
        showToast('تم تحديث بيانات هذا اليوم');
      } else {
        updateActiveAccount((acc) => ({
          ...acc,
          workdays: [newEntry, ...acc.workdays],
        }));
        showToast('تمت إضافة اليومية بنجاح');
      }
    }
    setEditingWorkday(null);
  };

  const handleDeleteWorkday = (id: string) => {
    updateActiveAccount((acc) => ({
      ...acc,
      workdays: acc.workdays.filter((w) => w.id !== id),
    }));
    showToast('تم حذف اليومية');
  };

  const handleToggleWorked = (id: string) => {
    updateActiveAccount((acc) => ({
      ...acc,
      workdays: acc.workdays.map((w) => {
        if (w.id === id) {
          if (!w.worked) {
            return { ...w, worked: true, dayValue: 1 };
          } else if (w.dayValue === 1) {
            return { ...w, worked: true, dayValue: 0.5 };
          } else {
            return { ...w, worked: false, dayValue: 0 };
          }
        }
        return w;
      }),
    }));
  };

  const handleToggleOvertime = (id: string) => {
    updateActiveAccount((acc) => ({
      ...acc,
      workdays: acc.workdays.map((w) => {
        if (w.id === id) {
          const nextVal = !w.hasOvertimeNight;
          return {
            ...w,
            hasOvertimeNight: nextVal,
            overtimeValue: nextVal ? 0.5 : 0,
          };
        }
        return w;
      }),
    }));
  };

  // Advances CRUD
  const handleSaveAdvance = (entryData: Partial<AdvanceEntry>) => {
    if (editingAdvance) {
      updateActiveAccount((acc) => ({
        ...acc,
        advances: acc.advances.map((a) =>
          a.id === editingAdvance.id ? ({ ...a, ...entryData } as AdvanceEntry) : a
        ),
      }));
      showToast('تم تعديل السلفة');
    } else {
      const newAdv: AdvanceEntry = {
        id: `adv-${Date.now()}`,
        date: entryData.date || todayStr,
        amount: entryData.amount || 0,
        note: entryData.note || 'سلفة أسبوعية',
      };
      updateActiveAccount((acc) => ({
        ...acc,
        advances: [newAdv, ...acc.advances],
      }));
      showToast('تم تسجيل السلفة بنجاح');
    }
    setEditingAdvance(null);
  };

  const handleDeleteAdvance = (id: string) => {
    updateActiveAccount((acc) => ({
      ...acc,
      advances: acc.advances.filter((a) => a.id !== id),
    }));
    showToast('تم حذف السلفة');
  };

  // Expenses CRUD
  const handleSaveExpense = (entryData: Partial<ExpenseEntry>) => {
    if (editingExpense) {
      updateActiveAccount((acc) => ({
        ...acc,
        expenses: acc.expenses.map((e) =>
          e.id === editingExpense.id ? ({ ...e, ...entryData } as ExpenseEntry) : e
        ),
      }));
      showToast('تم تعديل المصروف');
    } else {
      const newExp: ExpenseEntry = {
        id: `exp-${Date.now()}`,
        date: entryData.date || todayStr,
        amount: entryData.amount || 0,
        category: entryData.category || 'طعام ومشروبات',
        note: entryData.note || '',
      };
      updateActiveAccount((acc) => ({
        ...acc,
        expenses: [newExp, ...acc.expenses],
      }));
      showToast('تم تسجيل المصروف بنجاح');
    }
    setEditingExpense(null);
  };

  const handleDeleteExpense = (id: string) => {
    updateActiveAccount((acc) => ({
      ...acc,
      expenses: acc.expenses.filter((e) => e.id !== id),
    }));
    showToast('تم حذف المصروف');
  };

  // Accounts Management
  const handleCreateAccount = (name: string, dailyRate: number, currency: string, color: string) => {
    const newAccount: UserAccount = {
      id: `acc-${Date.now()}`,
      name,
      color,
      createdAt: new Date().toISOString(),
      settings: {
        dailyRate,
        currency,
        companyName: name,
      },
      workdays: [],
      advances: [],
      expenses: [],
    };
    setAccounts([...accounts, newAccount]);
    setActiveAccountId(newAccount.id);
    showToast(`تم إنشاء وتفعيل حساب "${name}" بنجاح`);
  };

  const handleQuickAddSecondAccount = () => {
    const count = accounts.length + 1;
    const colors = ['indigo', 'amber', 'purple', 'teal', 'rose'];
    const assignedColor = colors[count % colors.length] || 'indigo';
    const newAcc = createSecondAccount(`acc-${Date.now()}`, `الحساب الثاني (${count})`, assignedColor);
    setAccounts([...accounts, newAcc]);
    setActiveAccountId(newAcc.id);
    showToast(`تم إنشاء "${newAcc.name}" والتبديل إليه بنجاح`);
  };

  const handleUpdateAccount = (accountId: string, name: string, dailyRate: number, currency: string, color: string) => {
    setAccounts(
      accounts.map((acc) =>
        acc.id === accountId
          ? {
              ...acc,
              name,
              color,
              settings: {
                ...acc.settings,
                dailyRate,
                currency,
                companyName: name,
              },
            }
          : acc
      )
    );
    showToast('تم تحديث بيانات الحساب');
  };

  const handleDeleteAccount = (accountId: string) => {
    if (accounts.length <= 1) {
      showToast('لا يمكن حذف الحساب الوحيد');
      return;
    }
    const remaining = accounts.filter((a) => a.id !== accountId);
    setAccounts(remaining);
    if (activeAccountId === accountId) {
      setActiveAccountId(remaining[0].id);
    }
    showToast('تم حذف الحساب');
  };

  // Voice Assistant Actions Executor
  const handleExecuteVoiceAction = (response: VoiceAssistantResponse) => {
    if (response.action === 'add_workday' && response.workdayData) {
      const wd = response.workdayData;
      const targetDate = wd.date || todayStr;
      const existing = workdays.find((w) => w.date === targetDate);

      const entry: WorkDayEntry = {
        id: existing ? existing.id : `wd-${Date.now()}`,
        date: targetDate,
        worked: wd.worked ?? true,
        dayValue: wd.dayValue ?? 1,
        hasOvertimeNight: wd.hasOvertimeNight ?? false,
        overtimeValue: wd.hasOvertimeNight ? 0.5 : 0,
        note: wd.note || (wd.hasOvertimeNight ? 'يومية + سهرة' : 'يومية عمل'),
      };

      if (existing) {
        updateActiveAccount((acc) => ({
          ...acc,
          workdays: acc.workdays.map((w) => (w.date === targetDate ? entry : w)),
        }));
      } else {
        updateActiveAccount((acc) => ({
          ...acc,
          workdays: [entry, ...acc.workdays],
        }));
      }
      showToast(`تم تسجيل اليومية (${targetDate}) بنجاح`);
    } else if (response.action === 'add_advance' && response.advanceData) {
      const adv = response.advanceData;
      const newAdv: AdvanceEntry = {
        id: `adv-${Date.now()}`,
        date: adv.date || todayStr,
        amount: Number(adv.amount) || 0,
        note: adv.note || 'سلفة من الشركة',
      };
      updateActiveAccount((acc) => ({
        ...acc,
        advances: [newAdv, ...acc.advances],
      }));
      showToast(`تم تسجيل سلفة بقيمة ${newAdv.amount} ${settings.currency}`);
    } else if (response.action === 'add_expense' && response.expenseData) {
      const exp = response.expenseData;
      const newExp: ExpenseEntry = {
        id: `exp-${Date.now()}`,
        date: exp.date || todayStr,
        amount: Number(exp.amount) || 0,
        category: exp.category || 'طعام ومشروبات',
        note: exp.note || '',
      };
      updateActiveAccount((acc) => ({
        ...acc,
        expenses: [newExp, ...acc.expenses],
      }));
      showToast(`تم تسجيل مصروف بقيمة ${newExp.amount} ${settings.currency}`);
    } else if (response.action === 'create_account' && response.accountData?.accountName) {
      const accName = response.accountData.accountName;
      handleCreateAccount(accName, settings.dailyRate, settings.currency, 'indigo');
    } else if (response.action === 'switch_account') {
      const targetName = response.accountData?.accountName?.toLowerCase();
      const targetId = response.accountData?.targetAccountId;

      let found = accounts.find((a) => a.id === targetId);
      if (!found && targetName) {
        found = accounts.find((a) => a.name.toLowerCase().includes(targetName));
      }
      if (!found && accounts.length > 1) {
        // switch to the other account
        found = accounts.find((a) => a.id !== activeAccountId);
      }

      if (found) {
        setActiveAccountId(found.id);
        showToast(`تم التبديل إلى "${found.name}"`);
      }
    }
  };

  // Reset active account
  const handleResetData = () => {
    updateActiveAccount((acc) => ({
      ...acc,
      settings: defaultSettings,
      workdays: [],
      advances: [],
      expenses: [],
    }));
    showToast('تمت إعادة ضبط بيانات هذا الحساب');
  };

  const activeColorDef = ACCOUNT_COLORS.find((c) => c.id === activeAccount.color) || ACCOUNT_COLORS[0];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-emerald-100 selection:text-emerald-900 pb-20 sm:pb-12">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 text-xs sm:text-sm font-bold animate-fade-in no-print border border-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main App Header */}
      <Header
        settings={settings}
        activeAccount={activeAccount}
        accounts={accounts}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        onOpenPrint={() => {
          setActiveTab('settlement');
          setTimeout(() => window.print(), 200);
        }}
        onOpenAccountsModal={() => setIsAccountsModalOpen(true)}
        onOpenVoiceAssistant={() => setIsVoiceAssistantOpen(true)}
      />

      {/* Account Quick Switcher Banner (if user has multiple accounts or wants to add a 2nd account) */}
      <div className="bg-slate-100 border-b border-slate-200 py-2 px-4 sm:px-6 no-print">
        <div className="max-w-6xl mx-auto flex items-center justify-between flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-500 font-medium">الحسابات:</span>
            <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
              {accounts.map((acc) => {
                const isActive = acc.id === activeAccountId;
                const cDef = ACCOUNT_COLORS.find((c) => c.id === acc.color) || ACCOUNT_COLORS[0];
                return (
                  <button
                    key={acc.id}
                    onClick={() => setActiveAccountId(acc.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-bold transition-all ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-2xs border border-slate-300 ring-1 ring-slate-900/10'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${cDef.bg}`} />
                    <span>{acc.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="add-second-account-btn"
              onClick={handleQuickAddSecondAccount}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-indigo-50 text-indigo-700 hover:text-indigo-800 border border-slate-300 text-xs font-bold transition-colors shadow-2xs"
              title="إضافة حساب ثانٍ على الفور"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة حساب ثانٍ</span>
            </button>
            <button
              onClick={() => setIsAccountsModalOpen(true)}
              className="text-slate-500 hover:text-slate-800 font-medium hover:underline text-xs"
            >
              إدارة الحسابات
            </button>
          </div>
        </div>
      </div>

      {/* Main Body */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1.5 p-1.5 bg-slate-200/80 rounded-xl overflow-x-auto no-print">
          <button
            id="tab-overview"
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              activeTab === 'overview'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 text-emerald-600" />
            <span>الرئيسية والتصفية</span>
          </button>

          <button
            id="tab-workdays"
            onClick={() => setActiveTab('workdays')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              activeTab === 'workdays'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            <Calendar className="w-4 h-4 text-emerald-600" />
            <span>اليوميات والسهرات ({workdays.length})</span>
          </button>

          <button
            id="tab-advances"
            onClick={() => setActiveTab('advances')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              activeTab === 'advances'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            <HandCoins className="w-4 h-4 text-amber-600" />
            <span>سلف الشركة ({advances.length})</span>
          </button>

          <button
            id="tab-expenses"
            onClick={() => setActiveTab('expenses')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              activeTab === 'expenses'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            <ReceiptText className="w-4 h-4 text-rose-600" />
            <span>المصاريف الشخصية ({expenses.length})</span>
          </button>

          <button
            id="tab-settlement"
            onClick={() => setActiveTab('settlement')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
              activeTab === 'settlement'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
            <span>كشف التصفية النهائي</span>
          </button>
        </nav>

        {/* Quick Add Bar (Visible on all tabs except printable settlement) */}
        {activeTab !== 'settlement' && (
          <div className="no-print">
            <QuickAddBar
              todayRecorded={todayRecorded}
              onQuickMarkToday={handleQuickMarkToday}
              onOpenAddWorkday={() => {
                setEditingWorkday(null);
                setIsWorkdayModalOpen(true);
              }}
              onOpenAddAdvance={() => {
                setEditingAdvance(null);
                setIsAdvanceModalOpen(true);
              }}
              onOpenAddExpense={() => {
                setEditingExpense(null);
                setIsExpenseModalOpen(true);
              }}
            />
          </div>
        )}

        {/* Tab 1: Overview & Summary */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <SummaryCards
              stats={stats}
              settings={settings}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />

            {/* Quick Preview of Recent Activity */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
              {/* Workdays list preview */}
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-emerald-600" />
                    <span>آخر اليوميات المسجلة</span>
                  </h3>
                  <button
                    onClick={() => setActiveTab('workdays')}
                    className="text-xs text-emerald-700 font-bold hover:underline"
                  >
                    عرض الكل ({workdays.length})
                  </button>
                </div>
                <div className="space-y-2 text-xs">
                  {workdays.length === 0 ? (
                    <p className="text-slate-400 py-3 text-center">لا توجد يوميات مسجلة في هذا الحساب</p>
                  ) : (
                    workdays.slice(0, 4).map((w) => (
                      <div key={w.id} className="flex items-center justify-between py-1.5 border-b border-slate-50 last:border-0">
                        <div>
                          <div className="font-bold text-slate-800">{w.date}</div>
                          <div className="text-slate-500">{w.note || (w.worked ? 'يوم عمل' : 'إجازة')}</div>
                        </div>
                        <div className="text-left">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                            w.worked ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {w.worked ? (w.dayValue === 0.5 ? 'نصف يوم' : 'يوم كامل') : 'غياب'}
                          </span>
                          {w.hasOvertimeNight && (
                            <span className="block text-[10px] text-indigo-700 font-bold mt-0.5">
                              + سهرة (0.5)
                            </span>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Advances list preview */}
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <HandCoins className="w-4 h-4 text-amber-600" />
                    <span>آخر السلف المستلمة</span>
                  </h3>
                  <button
                    onClick={() => setActiveTab('advances')}
                    className="text-xs text-amber-700 font-bold hover:underline"
                  >
                    عرض الكل ({advances.length})
                  </button>
                </div>
                <div className="space-y-2 text-xs">
                  {advances.length === 0 ? (
                    <p className="text-slate-400 py-3 text-center">لا توجد سلف مسجلة</p>
                  ) : (
                    advances.slice(0, 4).map((a) => (
                      <div key={a.id} className="flex items-center justify-between py-1.5 border-b border-slate-50 last:border-0">
                        <div>
                          <div className="font-bold text-slate-800">{a.note || 'سلفة'}</div>
                          <div className="text-slate-500 font-mono text-[11px]">{a.date}</div>
                        </div>
                        <span className="font-bold text-amber-700 font-mono text-sm">
                          {a.amount} {settings.currency}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Expenses list preview */}
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <ReceiptText className="w-4 h-4 text-rose-600" />
                    <span>آخر المصاريف الشخصية</span>
                  </h3>
                  <button
                    onClick={() => setActiveTab('expenses')}
                    className="text-xs text-rose-700 font-bold hover:underline"
                  >
                    عرض الكل ({expenses.length})
                  </button>
                </div>
                <div className="space-y-2 text-xs">
                  {expenses.length === 0 ? (
                    <p className="text-slate-400 py-3 text-center">لا توجد مصاريف مسجلة</p>
                  ) : (
                    expenses.slice(0, 4).map((e) => (
                      <div key={e.id} className="flex items-center justify-between py-1.5 border-b border-slate-50 last:border-0">
                        <div>
                          <div className="font-bold text-slate-800">{e.note || e.category || 'مصروف'}</div>
                          <div className="text-slate-500 font-mono text-[11px]">{e.date}</div>
                        </div>
                        <span className="font-bold text-rose-700 font-mono text-sm">
                          {e.amount} {settings.currency}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Workdays */}
        {activeTab === 'workdays' && (
          <WorkdaysTab
            workdays={workdays}
            settings={settings}
            onAddWorkday={() => {
              setEditingWorkday(null);
              setIsWorkdayModalOpen(true);
            }}
            onEditWorkday={(entry) => {
              setEditingWorkday(entry);
              setIsWorkdayModalOpen(true);
            }}
            onDeleteWorkday={handleDeleteWorkday}
            onToggleWorked={handleToggleWorked}
            onToggleOvertime={handleToggleOvertime}
          />
        )}

        {/* Tab 3: Advances */}
        {activeTab === 'advances' && (
          <AdvancesTab
            advances={advances}
            settings={settings}
            onAddAdvance={() => {
              setEditingAdvance(null);
              setIsAdvanceModalOpen(true);
            }}
            onEditAdvance={(entry) => {
              setEditingAdvance(entry);
              setIsAdvanceModalOpen(true);
            }}
            onDeleteAdvance={handleDeleteAdvance}
          />
        )}

        {/* Tab 4: Expenses */}
        {activeTab === 'expenses' && (
          <ExpensesTab
            expenses={expenses}
            settings={settings}
            onAddExpense={() => {
              setEditingExpense(null);
              setIsExpenseModalOpen(true);
            }}
            onEditExpense={(entry) => {
              setEditingExpense(entry);
              setIsExpenseModalOpen(true);
            }}
            onDeleteExpense={handleDeleteExpense}
          />
        )}

        {/* Tab 5: Settlement Sheet */}
        {activeTab === 'settlement' && (
          <SettlementView
            stats={stats}
            settings={settings}
            workdays={workdays}
            advances={advances}
            expenses={expenses}
            onPrint={() => window.print()}
          />
        )}
      </main>

      {/* Floating Voice Assistant Button (Egyptian Dialect 🎙️) */}
      <div className="fixed bottom-6 left-6 z-40 no-print flex flex-col items-start gap-2">
        <button
          id="floating-voice-assistant-btn"
          onClick={() => setIsVoiceAssistantOpen(true)}
          className="group flex items-center gap-2.5 px-4 py-3 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white rounded-full shadow-lg shadow-emerald-700/25 hover:shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer border border-emerald-400/30"
          title="افتح المساعد الصوتي (يفهم اللهجة المصرية)"
        >
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
            <Mic className="w-4 h-4 animate-pulse text-amber-300" />
          </div>
          <div className="flex flex-col text-right">
            <span className="text-xs font-bold leading-tight flex items-center gap-1">
              <span>المساعد الصوتي</span>
              <Sparkles className="w-3 h-3 text-amber-300" />
            </span>
            <span className="text-[10px] text-emerald-100 font-medium">
              اتكلم بالمصري 🇪🇬
            </span>
          </div>
        </button>
      </div>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500 no-print">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span>حساباتي الشخصية — إدارة اليوميات والسلف والمصاريف</span>
            <span className="text-slate-300">•</span>
            <span className="font-bold text-slate-700">{activeAccount.name}</span>
          </div>
          <span className="font-mono text-slate-400">حفظ تلقائي محلي (Offline-Ready)</span>
        </div>
      </footer>

      {/* Modals */}
      <WorkdayModal
        isOpen={isWorkdayModalOpen}
        onClose={() => {
          setIsWorkdayModalOpen(false);
          setEditingWorkday(null);
        }}
        onSave={handleSaveWorkday}
        initialData={editingWorkday}
        settings={settings}
      />

      <AdvanceModal
        isOpen={isAdvanceModalOpen}
        onClose={() => {
          setIsAdvanceModalOpen(false);
          setEditingAdvance(null);
        }}
        onSave={handleSaveAdvance}
        initialData={editingAdvance}
        settings={settings}
      />

      <ExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => {
          setIsExpenseModalOpen(false);
          setEditingExpense(null);
        }}
        onSave={handleSaveExpense}
        initialData={editingExpense}
        settings={settings}
      />

      <SettingsModal
        isOpen={isSettingsModalOpen}
        onClose={() => setIsSettingsModalOpen(false)}
        settings={settings}
        onSaveSettings={(newSettings) => {
          updateActiveAccount((acc) => ({ ...acc, settings: newSettings }));
          showToast('تم حفظ الإعدادات');
        }}
        onResetData={handleResetData}
      />

      <AccountsModal
        isOpen={isAccountsModalOpen}
        onClose={() => setIsAccountsModalOpen(false)}
        accounts={accounts}
        activeAccountId={activeAccountId}
        onSelectAccount={(id) => {
          setActiveAccountId(id);
          const target = accounts.find((a) => a.id === id);
          showToast(`تم التبديل إلى "${target?.name || 'الحساب'}"`);
        }}
        onCreateAccount={handleCreateAccount}
        onUpdateAccount={handleUpdateAccount}
        onDeleteAccount={handleDeleteAccount}
      />

      <VoiceAssistantModal
        isOpen={isVoiceAssistantOpen}
        onClose={() => setIsVoiceAssistantOpen(false)}
        activeAccount={activeAccount}
        accounts={accounts}
        stats={stats}
        onExecuteAction={handleExecuteVoiceAction}
      />
    </div>
  );
}
