import React from 'react';
import { WorkDayEntry, AdvanceEntry, ExpenseEntry, AppSettings } from '../types';
import { SummaryStats, formatCurrency, formatArabicNumber, formatArabicDate } from '../utils/calculations';
import { 
  Building2, 
  Printer, 
  CheckCircle2, 
  Coins, 
  Calendar, 
  HandCoins, 
  ReceiptText,
  FileSpreadsheet,
  ArrowDown,
  Info
} from 'lucide-react';

interface SettlementViewProps {
  stats: SummaryStats;
  settings: AppSettings;
  workdays: WorkDayEntry[];
  advances: AdvanceEntry[];
  expenses: ExpenseEntry[];
  onPrint: () => void;
}

export const SettlementView: React.FC<SettlementViewProps> = ({
  stats,
  settings,
  workdays,
  advances,
  expenses,
  onPrint,
}) => {
  const currentDate = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 no-print">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
            <span>كشف التصفية والحساب الختامي</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            عرض شامل ودقيق لمعادلات تصفية الشركة ورصيدك الشخصي الفعلي
          </p>
        </div>

        <button
          id="btn-print-settlement"
          onClick={onPrint}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold shadow-xs transition-colors w-full sm:w-auto justify-center"
        >
          <Printer className="w-4 h-4" />
          <span>طباعة كشف التصفية (PDF)</span>
        </button>
      </div>

      {/* Printable Sheet Box */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-8 print:border-none print:shadow-none print:p-0">
        {/* Printable Header */}
        <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
              كشف تصفية ومستحقات
            </span>
            <h1 className="text-2xl font-black text-slate-900 mt-2">
              تصفية حساب: {settings.companyName || 'الشركة'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              تاريخ إصدار الكشف: {formatArabicDate(currentDate)}
            </p>
          </div>

          <div className="text-left bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-600 font-medium">
            <div>سعر اليومية المعتمد: <strong className="text-slate-900">{formatCurrency(settings.dailyRate, settings.currency)}</strong></div>
            <div>السهرة الإضافية: <strong className="text-slate-900">0.5 يومية ({formatCurrency(settings.dailyRate * 0.5, settings.currency)})</strong></div>
          </div>
        </div>

        {/* Section 1: معادلة التصفية مع الشركة */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-sm">
              1
            </span>
            <h3 className="text-base font-bold text-slate-900">
              أولاً: تصفية الحساب مع الشركة (المتبقي لي من الشركة)
            </h3>
          </div>

          {/* Equation Banner */}
          <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4">
            <div className="text-xs font-bold text-emerald-800 mb-2">
              قاعدة الحساب المعتمدة: (اليوميات + السهرات) − إجمالي السلف = المبلغ المتبقي لي من الشركة
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="bg-white p-3 rounded-lg border border-emerald-100">
                <div className="text-xs text-slate-500 font-medium">إجمالي دخل اليوميات والسهرات</div>
                <div className="text-lg font-bold text-emerald-800 mt-1">
                  {formatCurrency(stats.totalEarned, settings.currency)}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  ({formatArabicNumber(stats.totalWorkedDays)} يومية + {formatArabicNumber(stats.totalOvertimeNights)} سهرة)
                </div>
              </div>

              <div className="bg-white p-3 rounded-lg border border-emerald-100">
                <div className="text-xs text-slate-500 font-medium">إجمالي السلف المخصومة</div>
                <div className="text-lg font-bold text-amber-700 mt-1">
                  − {formatCurrency(stats.totalAdvances, settings.currency)}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  ({advances.length} دفعات مستلمة)
                </div>
              </div>

              <div className="bg-emerald-700 text-white p-3 rounded-lg shadow-xs">
                <div className="text-xs text-emerald-100 font-medium">المتبقي الصافي لك من الشركة</div>
                <div className="text-xl font-black mt-1">
                  {formatCurrency(stats.remainingFromCompany, settings.currency)}
                </div>
                <div className="text-xs text-emerald-200 mt-0.5">
                  {stats.remainingFromCompany >= 0 ? 'مبلغ مستحق للدفع' : 'عليك سداد الفارق'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: معادلة الرصيد الشخصي الفعلي (الكاش في الجيب) */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
              2
            </span>
            <h3 className="text-base font-bold text-slate-900">
              ثانياً: رصيدي الشخصي الفعلي (الكاش المتبقي في الجيب)
            </h3>
          </div>

          {/* Equation Banner */}
          <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-4">
            <div className="text-xs font-bold text-blue-800 mb-2">
              قاعدة الحساب المعتمدة: المبالغ التي استلمتها (السلف) − المصاريف الشخصية = رصيدي الحالي
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="bg-white p-3 rounded-lg border border-blue-100">
                <div className="text-xs text-slate-500 font-medium">المبالغ المستلمة فعلياً (السلف)</div>
                <div className="text-lg font-bold text-blue-800 mt-1">
                  {formatCurrency(stats.totalAdvances, settings.currency)}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  السيولة النقدية المستلمة كاش
                </div>
              </div>

              <div className="bg-white p-3 rounded-lg border border-blue-100">
                <div className="text-xs text-slate-500 font-medium">إجمالي المصاريف الشخصية</div>
                <div className="text-lg font-bold text-rose-700 mt-1">
                  − {formatCurrency(stats.totalExpenses, settings.currency)}
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  ({expenses.length} بنود مصاريف)
                </div>
              </div>

              <div className="bg-blue-900 text-white p-3 rounded-lg shadow-xs">
                <div className="text-xs text-blue-100 font-medium">رصيدك الشخصي الكاش الآن</div>
                <div className="text-xl font-black mt-1">
                  {formatCurrency(stats.personalBalance, settings.currency)}
                </div>
                <div className="text-xs text-blue-200 mt-0.5">
                  {stats.personalBalance >= 0 ? 'متبقي معك كاش' : 'عجز مالي'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Itemized Tables for Print or Review */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
          {/* Advances mini table */}
          <div className="border border-slate-200 rounded-xl p-4">
            <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center justify-between">
              <span>بيان السلف المستلمة من الشركة</span>
              <span className="text-xs text-amber-700 font-bold">
                {formatCurrency(stats.totalAdvances, settings.currency)}
              </span>
            </h4>
            <div className="space-y-2 text-xs">
              {advances.length === 0 ? (
                <p className="text-slate-400">لا توجد سلف مسجلة</p>
              ) : (
                advances.map((a) => (
                  <div key={a.id} className="flex items-center justify-between py-1 border-b border-slate-100 last:border-0">
                    <div>
                      <span className="font-medium text-slate-800">{a.note || 'سلفة'}</span>
                      <span className="text-slate-400 mr-2 font-mono">{a.date}</span>
                    </div>
                    <span className="font-bold text-slate-900">{formatCurrency(a.amount, settings.currency)}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Expenses mini table */}
          <div className="border border-slate-200 rounded-xl p-4">
            <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center justify-between">
              <span>بيان المصاريف الشخصية</span>
              <span className="text-xs text-rose-700 font-bold">
                {formatCurrency(stats.totalExpenses, settings.currency)}
              </span>
            </h4>
            <div className="space-y-2 text-xs">
              {expenses.length === 0 ? (
                <p className="text-slate-400">لا توجد مصاريف مسجلة</p>
              ) : (
                expenses.map((e) => (
                  <div key={e.id} className="flex items-center justify-between py-1 border-b border-slate-100 last:border-0">
                    <div>
                      <span className="font-medium text-slate-800">{e.note || e.category || 'مصروف'}</span>
                      <span className="text-slate-400 mr-2 font-mono">{e.date}</span>
                    </div>
                    <span className="font-bold text-slate-900">{formatCurrency(e.amount, settings.currency)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Printable Signature Lines */}
        <div className="pt-8 border-t border-slate-300 grid grid-cols-2 gap-8 text-center text-xs font-bold text-slate-700">
          <div>
            <p className="mb-8">توقيع المستلم (العامل)</p>
            <div className="border-b border-slate-400 w-36 mx-auto" />
          </div>
          <div>
            <p className="mb-8">اعتماد المحاسب / الشركة</p>
            <div className="border-b border-slate-400 w-36 mx-auto" />
          </div>
        </div>
      </div>
    </div>
  );
};
