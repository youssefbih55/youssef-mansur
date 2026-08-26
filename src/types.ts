export interface WorkDayEntry {
  id: string;
  date: string; // YYYY-MM-DD
  worked: boolean; // هل اشتغلت
  dayValue: number; // 1 = يوم كامل، 0.5 = نصف يومية، 0 = غياب
  hasOvertimeNight: boolean; // سهرة إضافية
  overtimeValue: number; // 0.5 يومية لكل سهرة
  dailyRate?: number; // إذا كان هناك سعر يومية مخصص لهذا اليوم
  note?: string; // ملاحظات أو مكان العمل
}

export interface AdvanceEntry {
  id: string;
  date: string; // YYYY-MM-DD
  amount: number; // المبلغ
  note?: string; // بيان أو أسبوع السلفة
}

export interface ExpenseEntry {
  id: string;
  date: string; // YYYY-MM-DD
  amount: number; // المبلغ
  category?: string; // فئة المصروف
  note?: string; // التفاصيل
}

export interface AppSettings {
  dailyRate: number; // سعر اليومية الأساسي
  currency: string; // العملة (ج.م، ر.س، د.إ، إلخ)
  companyName: string; // اسم الشركة أو جهة العمل
}

export interface UserAccount {
  id: string;
  name: string;
  color?: string; // e.g. emerald, indigo, violet, amber, teal
  settings: AppSettings;
  workdays: WorkDayEntry[];
  advances: AdvanceEntry[];
  expenses: ExpenseEntry[];
  createdAt: string;
}

export type ActiveTab = 'overview' | 'workdays' | 'advances' | 'expenses' | 'settlement';

export interface VoiceAssistantResponse {
  transcribedText?: string;
  reply: string;
  action: 'add_workday' | 'add_advance' | 'add_expense' | 'query_summary' | 'create_account' | 'switch_account' | 'general_reply';
  workdayData?: Partial<WorkDayEntry>;
  advanceData?: Partial<AdvanceEntry>;
  expenseData?: Partial<ExpenseEntry>;
  accountData?: {
    accountName?: string;
    targetAccountId?: string;
  };
}
