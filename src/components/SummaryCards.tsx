import React from 'react';
import { SummaryStats, formatCurrency, formatArabicNumber } from '../utils/calculations';
import { AppSettings } from '../types';
import { 
  Building2, 
  Coins, 
  Calendar, 
  HandCoins, 
  ReceiptText, 
  ArrowUpRight, 
  ArrowDownLeft,
  Equal
} from 'lucide-react';

interface SummaryCardsProps {
  stats: SummaryStats;
  settings: AppSettings;
  onNavigateTab: (tab: 'workdays' | 'advances' | 'expenses' | 'settlement') => void;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  stats,
  settings,
  onNavigateTab,
}) => {
  const isRemainingPositive = stats.remainingFromCompany >= 0;
  const isPersonalBalancePositive = stats.personalBalance >= 0;

  return (
    <section className="space-y-4">
      {/* 2 Primary Core Formulas Requested by User */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card 1: التصفية مع الشركة (المتبقي من الشركة) */}
        <div 
          id="card-company-settlement"
          onClick={() => onNavigateTab('settlement')}
          className="cursor-pointer bg-gradient-to-br from-emerald-900 to-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-emerald-800/40 relative overflow-hidden transition-transform hover:scale-[1.01]"
        >
          {/* Subtle decorative background glow */}
          <div className="absolute top-0 left-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-lg bg-emerald-800/60 text-emerald-300">
                <Building2 className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-white">المتبقي لي من الشركة (التصفية)</h2>
                <p className="text-xs text-emerald-200/80">مستحقات اليوميات والسهرات بعد خصم السلف</p>
              </div>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
              isRemainingPositive ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
            }`}>
              {isRemainingPositive ? 'مستحق لك' : 'سحب بالزيادة'}
            </span>
          </div>

          <div className="my-4">
            <div className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              {formatCurrency(stats.remainingFromCompany, settings.currency)}
            </div>
          </div>

          {/* Explicit formula breakdown */}
          <div className="pt-3 border-t border-emerald-800/60 flex items-center justify-between text-xs sm:text-sm text-emerald-100/90 font-medium">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-emerald-300">اليوميات والسهرات ({formatCurrency(stats.totalEarned, settings.currency)})</span>
              <span className="text-slate-400 font-bold">−</span>
              <span className="text-amber-300">السلف ({formatCurrency(stats.totalAdvances, settings.currency)})</span>
            </div>
            <span className="text-xs text-emerald-300 underline font-normal hidden sm:inline">
              عرض التفاصيل ←
            </span>
          </div>
        </div>

        {/* Card 2: الرصيد الشخصي (الكاش الحالي) */}
        <div 
          id="card-personal-balance"
          onClick={() => onNavigateTab('expenses')}
          className="cursor-pointer bg-gradient-to-br from-blue-950 to-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-blue-800/40 relative overflow-hidden transition-transform hover:scale-[1.01]"
        >
          {/* Subtle decorative glow */}
          <div className="absolute top-0 left-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-lg bg-blue-800/60 text-blue-300">
                <Coins className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-white">رصيدي الشخصي الحالي (الكاش)</h2>
                <p className="text-xs text-blue-200/80">المبلغ المتبقي معك في جيبك بعد المصاريف</p>
              </div>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
              isPersonalBalancePositive ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
            }`}>
              {isPersonalBalancePositive ? 'فائض كاش' : 'عجز في السيولة'}
            </span>
          </div>

          <div className="my-4">
            <div className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              {formatCurrency(stats.personalBalance, settings.currency)}
            </div>
          </div>

          {/* Explicit formula breakdown */}
          <div className="pt-3 border-t border-blue-800/60 flex items-center justify-between text-xs sm:text-sm text-blue-100/90 font-medium">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-blue-300">المستلم (السلف: {formatCurrency(stats.totalAdvances, settings.currency)})</span>
              <span className="text-slate-400 font-bold">−</span>
              <span className="text-rose-300">المصاريف ({formatCurrency(stats.totalExpenses, settings.currency)})</span>
            </div>
            <span className="text-xs text-blue-300 underline font-normal hidden sm:inline">
              سجل المصاريف ←
            </span>
          </div>
        </div>
      </div>

      {/* 3 Secondary Detailed Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {/* Total Earned & Days Breakdown */}
        <div 
          id="stat-earned"
          onClick={() => onNavigateTab('workdays')}
          className="cursor-pointer bg-white rounded-xl p-4 border border-slate-200 shadow-2xs hover:border-emerald-300 hover:shadow-xs transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">إجمالي مستحقات الشغل</span>
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
              <Calendar className="w-4 h-4" />
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900">
            {formatCurrency(stats.totalEarned, settings.currency)}
          </div>
          <div className="mt-2 text-xs text-slate-600 flex items-center gap-1 flex-wrap font-medium">
            <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 font-bold">
              {formatArabicNumber(stats.totalWorkedDays)} يوم
            </span>
            <span>+</span>
            <span className="bg-amber-50 text-amber-800 px-1.5 py-0.5 rounded font-bold">
              {formatArabicNumber(stats.totalOvertimeNights)} سهرة ({formatArabicNumber(stats.totalOvertimeNights * 0.5)} يوم)
            </span>
          </div>
        </div>

        {/* Total Advances */}
        <div 
          id="stat-advances"
          onClick={() => onNavigateTab('advances')}
          className="cursor-pointer bg-white rounded-xl p-4 border border-slate-200 shadow-2xs hover:border-amber-300 hover:shadow-xs transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">إجمالي السلف من الشركة</span>
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
              <HandCoins className="w-4 h-4" />
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-amber-700">
            {formatCurrency(stats.totalAdvances, settings.currency)}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-medium">
            تخصم من حساب الشركة وتضاف للرصيد الكاش
          </div>
        </div>

        {/* Total Expenses */}
        <div 
          id="stat-expenses"
          onClick={() => onNavigateTab('expenses')}
          className="cursor-pointer bg-white rounded-xl p-4 border border-slate-200 shadow-2xs hover:border-rose-300 hover:shadow-xs transition-all"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">إجمالي المصاريف الشخصية</span>
            <span className="p-1.5 rounded-lg bg-rose-50 text-rose-700">
              <ReceiptText className="w-4 h-4" />
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-rose-700">
            {formatCurrency(stats.totalExpenses, settings.currency)}
          </div>
          <div className="mt-2 text-xs text-slate-500 font-medium">
            تخصم من السلف المستلمة لمعرفة الكاش المتبقي
          </div>
        </div>
      </div>
    </section>
  );
};
