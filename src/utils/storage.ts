import { AppSettings, WorkDayEntry, AdvanceEntry, ExpenseEntry, UserAccount } from '../types';

const STORAGE_KEYS = {
  MULTI_ACCOUNTS: 'my_accounts_all_accounts',
  ACTIVE_ACCOUNT_ID: 'my_accounts_active_account_id',
  LEGACY_SETTINGS: 'my_accounts_settings',
  LEGACY_WORKDAYS: 'my_accounts_workdays',
  LEGACY_ADVANCES: 'my_accounts_advances',
  LEGACY_EXPENSES: 'my_accounts_expenses',
};

export const defaultSettings: AppSettings = {
  dailyRate: 150,
  currency: 'ج.م',
  companyName: 'الشركة / جهة العمل',
};

export const getTodayDateString = (): string => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

export const ACCOUNT_COLORS = [
  { id: 'emerald', bg: 'bg-emerald-600', lightBg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  { id: 'indigo', bg: 'bg-indigo-600', lightBg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
  { id: 'amber', bg: 'bg-amber-600', lightBg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  { id: 'purple', bg: 'bg-purple-600', lightBg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  { id: 'cyan', bg: 'bg-cyan-600', lightBg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200' },
  { id: 'rose', bg: 'bg-rose-600', lightBg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
];

export const createDefaultAccount = (id: string = 'acc-1', name: string = 'الحساب الأساسي (الشركة)', color: string = 'emerald'): UserAccount => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');

  return {
    id,
    name,
    color,
    createdAt: now.toISOString(),
    settings: {
      dailyRate: 150,
      currency: 'ج.م',
      companyName: 'شركة المقاولات / جهة العمل الأساسية',
    },
    workdays: [
      {
        id: 'wd-1',
        date: `${year}-${month}-01`,
        worked: true,
        dayValue: 1,
        hasOvertimeNight: true,
        overtimeValue: 0.5,
        note: 'عمل كامل + سهرة إضافية',
      },
      {
        id: 'wd-2',
        date: `${year}-${month}-02`,
        worked: true,
        dayValue: 1,
        hasOvertimeNight: false,
        overtimeValue: 0,
        note: 'يومية عادية',
      },
      {
        id: 'wd-3',
        date: `${year}-${month}-03`,
        worked: true,
        dayValue: 1,
        hasOvertimeNight: true,
        overtimeValue: 0.5,
        note: 'سهرة إضافية',
      },
      {
        id: 'wd-4',
        date: `${year}-${month}-04`,
        worked: true,
        dayValue: 1,
        hasOvertimeNight: false,
        overtimeValue: 0,
        note: '',
      },
      {
        id: 'wd-5',
        date: `${year}-${month}-05`,
        worked: false,
        dayValue: 0,
        hasOvertimeNight: false,
        overtimeValue: 0,
        note: 'إجازة / راحة',
      },
    ],
    advances: [
      {
        id: 'adv-1',
        date: `${year}-${month}-02`,
        amount: 300,
        note: 'سلفة الأسبوع الأول كاش',
      },
    ],
    expenses: [
      {
        id: 'exp-1',
        date: `${year}-${month}-02`,
        amount: 60,
        category: 'طعام ومشروبات',
        note: 'غداء ومشروبات أثناء العمل',
      },
      {
        id: 'exp-2',
        date: `${year}-${month}-03`,
        amount: 40,
        category: 'مواصلات',
        note: 'مواصلات انتقال لموقع العمل',
      },
    ],
  };
};

export const createSecondAccount = (id: string = `acc-${Date.now()}`, name: string = 'حساب الشغل الإضافي / الحساب الثاني', color: string = 'indigo'): UserAccount => {
  return {
    id,
    name,
    color,
    createdAt: new Date().toISOString(),
    settings: {
      dailyRate: 180,
      currency: 'ج.م',
      companyName: 'شغل حر / ورشة خارجية',
    },
    workdays: [],
    advances: [],
    expenses: [],
  };
};

export const getInitialAccounts = (): UserAccount[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.MULTI_ACCOUNTS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }

    // Migrate from single account data if present
    const legacySettings = localStorage.getItem(STORAGE_KEYS.LEGACY_SETTINGS);
    const legacyWorkdays = localStorage.getItem(STORAGE_KEYS.LEGACY_WORKDAYS);
    const legacyAdvances = localStorage.getItem(STORAGE_KEYS.LEGACY_ADVANCES);
    const legacyExpenses = localStorage.getItem(STORAGE_KEYS.LEGACY_EXPENSES);

    if (legacySettings || legacyWorkdays || legacyAdvances || legacyExpenses) {
      const migratedAcc: UserAccount = {
        id: 'acc-1',
        name: 'الحساب الأساسي',
        color: 'emerald',
        createdAt: new Date().toISOString(),
        settings: legacySettings ? JSON.parse(legacySettings) : defaultSettings,
        workdays: legacyWorkdays ? JSON.parse(legacyWorkdays) : [],
        advances: legacyAdvances ? JSON.parse(legacyAdvances) : [],
        expenses: legacyExpenses ? JSON.parse(legacyExpenses) : [],
      };
      return [migratedAcc];
    }
  } catch (e) {
    console.error('Error loading accounts:', e);
  }

  return [createDefaultAccount('acc-1', 'الحساب الأساسي (الشركة)', 'emerald')];
};

export const getInitialActiveAccountId = (accounts: UserAccount[]): string => {
  try {
    const savedId = localStorage.getItem(STORAGE_KEYS.ACTIVE_ACCOUNT_ID);
    if (savedId && accounts.some((a) => a.id === savedId)) {
      return savedId;
    }
  } catch (e) {
    console.error('Error loading active account ID:', e);
  }
  return accounts[0]?.id || 'acc-1';
};

export const saveAccounts = (accounts: UserAccount[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.MULTI_ACCOUNTS, JSON.stringify(accounts));
  } catch (e) {
    console.error('Error saving accounts:', e);
  }
};

export const saveActiveAccountId = (id: string) => {
  try {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_ACCOUNT_ID, id);
  } catch (e) {
    console.error('Error saving active account ID:', e);
  }
};
