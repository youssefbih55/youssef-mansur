import { WorkDayEntry, AdvanceEntry, ExpenseEntry, AppSettings } from '../types';

export interface SummaryStats {
  totalWorkedDays: number;
  totalOvertimeNights: number;
  totalEquivalentDays: number;
  totalEarned: number;
  totalAdvances: number;
  remainingFromCompany: number;
  totalExpenses: number;
  personalBalance: number;
}

export const calculateSummary = (
  workdays: WorkDayEntry[],
  advances: AdvanceEntry[],
  expenses: ExpenseEntry[],
  settings: AppSettings
): SummaryStats => {
  // Sum of work days (e.g. 1 = full day, 0.5 = half day)
  const totalWorkedDays = workdays.reduce((acc, curr) => {
    return acc + (curr.worked ? (curr.dayValue ?? 1) : 0);
  }, 0);

  // Sum of overtime nights (each night = 0.5 day)
  const totalOvertimeNights = workdays.reduce((acc, curr) => {
    return acc + (curr.hasOvertimeNight ? (curr.overtimeValue || 0.5) : 0);
  }, 0);

  const totalEquivalentDays = totalWorkedDays + totalOvertimeNights;

  // Income calculation
  // Each day uses either custom daily rate or global setting daily rate
  const totalEarned = workdays.reduce((acc, curr) => {
    const rate = curr.dailyRate && curr.dailyRate > 0 ? curr.dailyRate : settings.dailyRate;
    const dayIncome = (curr.worked ? (curr.dayValue ?? 1) : 0) * rate;
    const overtimeIncome = (curr.hasOvertimeNight ? (curr.overtimeValue || 0.5) : 0) * rate;
    return acc + dayIncome + overtimeIncome;
  }, 0);

  // Total advances
  const totalAdvances = advances.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  // معادلة التصفية: اليوميات + السهرات − السلف = المتبقي من الشركة
  const remainingFromCompany = totalEarned - totalAdvances;

  // Total personal expenses
  const totalExpenses = expenses.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  // معادلة الرصيد الشخصي: المبالغ التي استلمتها (السلف) − المصاريف الشخصية = رصيدي الحالي
  const personalBalance = totalAdvances - totalExpenses;

  return {
    totalWorkedDays,
    totalOvertimeNights,
    totalEquivalentDays,
    totalEarned,
    totalAdvances,
    remainingFromCompany,
    totalExpenses,
    personalBalance,
  };
};

export const formatCurrency = (amount: number, currency: string = 'ج.م'): string => {
  const formatted = new Intl.NumberFormat('ar-EG', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(amount);
  return `${formatted} ${currency}`;
};

export const formatArabicNumber = (num: number): string => {
  return new Intl.NumberFormat('ar-EG', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(num);
};

export const getArabicDayName = (dateString: string): string => {
  if (!dateString) return '';
  const date = new Date(dateString + 'T00:00:00');
  return new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(date);
};

export const formatArabicDate = (dateString: string): string => {
  if (!dateString) return '';
  const date = new Date(dateString + 'T00:00:00');
  return new Intl.DateTimeFormat('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
};

export const getMonthYearString = (dateString: string): string => {
  if (!dateString) return '';
  const date = new Date(dateString + 'T00:00:00');
  return new Intl.DateTimeFormat('ar-EG', {
    year: 'numeric',
    month: 'long',
  }).format(date);
};
