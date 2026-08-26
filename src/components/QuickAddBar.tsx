import React from 'react';
import { Plus, Check, Moon, DollarSign, Receipt, Sparkles } from 'lucide-react';
import { getTodayDateString, defaultSettings } from '../utils/storage';
import { formatArabicDate, getArabicDayName } from '../utils/calculations';

interface QuickAddBarProps {
  onOpenAddWorkday: (date?: string) => void;
  onOpenAddAdvance: () => void;
  onOpenAddExpense: () => void;
  onQuickMarkToday: (hasNight: boolean) => void;
  todayRecorded: boolean;
}

export const QuickAddBar: React.FC<QuickAddBarProps> = ({
  onOpenAddWorkday,
  onOpenAddAdvance,
  onOpenAddExpense,
  onQuickMarkToday,
  todayRecorded,
}) => {
  const todayStr = getTodayDateString();
  const dayName = getArabicDayName(todayStr);

  return (
    <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-xs">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        {/* Today Info */}
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-sm font-bold text-slate-800">
            اليوم: {dayName} ({formatArabicDate(todayStr)})
          </span>
          {todayRecorded && (
            <span className="bg-emerald-50 text-emerald-700 text-xs px-2 py-0.5 rounded-full font-bold border border-emerald-200">
              ✓ مسجل
            </span>
          )}
        </div>

        {/* Quick action buttons */}
        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
          {/* Quick Mark Today Work (if not already recorded or quick overwrite) */}
          <button
            id="btn-quick-work-day"
            onClick={() => onQuickMarkToday(false)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors"
            title="تسجيل يومية اليوم كيوم عمل عادي"
          >
            <Check className="w-4 h-4" />
            <span>تسجيل عمل اليوم (يومية)</span>
          </button>

          {/* Quick Mark Today Work + Night */}
          <button
            id="btn-quick-work-night"
            onClick={() => onQuickMarkToday(true)}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors"
            title="تسجيل يومية اليوم + سهرة إضافية (1.5 يومية)"
          >
            <Moon className="w-4 h-4" />
            <span>يومية + سهرة (+0.5)</span>
          </button>

          {/* Add Advance */}
          <button
            id="btn-quick-add-advance"
            onClick={onOpenAddAdvance}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs sm:text-sm font-bold transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-amber-700" />
            <span>سلفة شركة</span>
          </button>

          {/* Add Expense */}
          <button
            id="btn-quick-add-expense"
            onClick={onOpenAddExpense}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-300 text-xs sm:text-sm font-bold transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-rose-700" />
            <span>مصروف شخصي</span>
          </button>
        </div>
      </div>
    </div>
  );
};
