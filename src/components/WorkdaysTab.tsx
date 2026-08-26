import React, { useState } from 'react';
import { WorkDayEntry, AppSettings } from '../types';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  XCircle, 
  Moon, 
  Calendar,
  AlertCircle,
  Filter
} from 'lucide-react';
import { 
  formatArabicDate, 
  getArabicDayName, 
  formatCurrency, 
  formatArabicNumber 
} from '../utils/calculations';

interface WorkdaysTabProps {
  workdays: WorkDayEntry[];
  settings: AppSettings;
  onAddWorkday: () => void;
  onEditWorkday: (entry: WorkDayEntry) => void;
  onDeleteWorkday: (id: string) => void;
  onToggleWorked: (id: string) => void;
  onToggleOvertime: (id: string) => void;
}

export const WorkdaysTab: React.FC<WorkdaysTabProps> = ({
  workdays,
  settings,
  onAddWorkday,
  onEditWorkday,
  onDeleteWorkday,
  onToggleWorked,
  onToggleOvertime,
}) => {
  const [filterMonth, setFilterMonth] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Extract unique months for filter
  const months = Array.from(
    new Set(workdays.map((w) => w.date.substring(0, 7)))
  ).sort().reverse();

  // Filtered and sorted workdays (newest first)
  const filteredWorkdays = workdays
    .filter((w) => {
      const matchMonth = filterMonth === 'all' || w.date.startsWith(filterMonth);
      const matchSearch =
        searchTerm === '' ||
        w.note?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.date.includes(searchTerm);
      return matchMonth && matchSearch;
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  // Totals for filtered list
  const totalFilteredDays = filteredWorkdays.reduce(
    (acc, curr) => acc + (curr.worked ? (curr.dayValue ?? 1) : 0),
    0
  );
  const totalFilteredNights = filteredWorkdays.reduce(
    (acc, curr) => acc + (curr.hasOvertimeNight ? (curr.overtimeValue || 0.5) : 0),
    0
  );
  const totalFilteredEquivalent = totalFilteredDays + totalFilteredNights;
  const totalFilteredEarned = filteredWorkdays.reduce((acc, curr) => {
    const rate = curr.dailyRate && curr.dailyRate > 0 ? curr.dailyRate : settings.dailyRate;
    const dayIncome = (curr.worked ? (curr.dayValue ?? 1) : 0) * rate;
    const nightIncome = (curr.hasOvertimeNight ? (curr.overtimeValue || 0.5) : 0) * rate;
    return acc + dayIncome + nightIncome;
  }, 0);

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-600" />
            <span>سجل اليوميات والسهرات الإضافية</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            تسجيل كل يوم عمل مع السهرة الإضافية (تُحسب السهرة بنصف يومية = 0.5)
          </p>
        </div>

        <button
          id="btn-add-workday-tab"
          onClick={onAddWorkday}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-bold shadow-xs transition-colors w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة يومية جديدة</span>
        </button>
      </div>

      {/* Filter and Summary Strip */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Month selector */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="text-xs font-bold text-slate-700">تصفية حسب الشهر:</span>
            <select
              id="filter-month-select"
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">جميع الأشهر</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* Quick Filter Total Summary Pills */}
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="bg-emerald-50 text-emerald-900 border border-emerald-200 px-2.5 py-1 rounded-md font-bold">
              اليوميات: {formatArabicNumber(totalFilteredDays)} يوم
            </span>
            <span className="bg-indigo-50 text-indigo-900 border border-indigo-200 px-2.5 py-1 rounded-md font-bold">
              السهرات: {formatArabicNumber(totalFilteredNights)} سهرة ({formatArabicNumber(totalFilteredNights * 0.5)} يوم)
            </span>
            <span className="bg-slate-100 text-slate-800 border border-slate-300 px-2.5 py-1 rounded-md font-black">
              المستحق: {formatCurrency(totalFilteredEarned, settings.currency)}
            </span>
          </div>
        </div>
      </div>

      {/* Table & Cards */}
      {filteredWorkdays.length === 0 ? (
        <div className="bg-white rounded-xl p-8 border border-slate-200 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-slate-600 font-medium">لا توجد يوميات مسجلة لهذا التحديد</p>
          <button
            onClick={onAddWorkday}
            className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-800 text-sm font-bold underline"
          >
            اضغط هنا لتسجيل يومية الآن
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-bold text-slate-600">
                  <th className="py-3 px-4">اليوم والتاريخ</th>
                  <th className="py-3 px-4 text-center">هل اشتغلت؟</th>
                  <th className="py-3 px-4 text-center">سهرة إضافية (+0.5)</th>
                  <th className="py-3 px-4 text-center">إجمالي المحسوب</th>
                  <th className="py-3 px-4">مستحق اليوم</th>
                  <th className="py-3 px-4">ملاحظات</th>
                  <th className="py-3 px-4 text-center no-print">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredWorkdays.map((item) => {
                  const rate = item.dailyRate && item.dailyRate > 0 ? item.dailyRate : settings.dailyRate;
                  const dayInc = (item.worked ? (item.dayValue ?? 1) : 0) * rate;
                  const nightInc = (item.hasOvertimeNight ? (item.overtimeValue || 0.5) : 0) * rate;
                  const totalDayMoney = dayInc + nightInc;
                  const totalDayEquivalent = (item.worked ? (item.dayValue ?? 1) : 0) + (item.hasOvertimeNight ? (item.overtimeValue || 0.5) : 0);

                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50/60 transition-colors ${
                        !item.worked ? 'bg-slate-50/30 text-slate-400' : ''
                      }`}
                    >
                      {/* Date */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">
                          {getArabicDayName(item.date)}
                        </div>
                        <div className="text-xs text-slate-500 font-mono">
                          {item.date}
                        </div>
                      </td>

                      {/* Worked Toggle */}
                      <td className="py-3 px-4 text-center">
                        <button
                          id={`toggle-work-${item.id}`}
                          onClick={() => onToggleWorked(item.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${
                            item.worked
                              ? item.dayValue === 0.5
                                ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                                : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                          }`}
                          title="انقر لتغيير حالة العمل (يوم كامل / نصف يوم / غياب)"
                        >
                          {item.worked ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span>{item.dayValue === 0.5 ? 'نصف يوم (0.5)' : 'يوم كامل (1.0)'}</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5 text-slate-500" />
                              <span>غياب / لم أعمل</span>
                            </>
                          )}
                        </button>
                      </td>

                      {/* Overtime Toggle */}
                      <td className="py-3 px-4 text-center">
                        <button
                          id={`toggle-overtime-${item.id}`}
                          onClick={() => onToggleOvertime(item.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${
                            item.hasOvertimeNight
                              ? 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200'
                              : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                          }`}
                          title="انقر لتفعيل أو إلغاء السهرة الإضافية (تُحسب بنصف يومية)"
                        >
                          <Moon className={`w-3.5 h-3.5 ${item.hasOvertimeNight ? 'text-indigo-600' : 'text-slate-400'}`} />
                          <span>{item.hasOvertimeNight ? 'سهرة (+0.5)' : 'بدون سهرة'}</span>
                        </button>
                      </td>

                      {/* Equivalent day units */}
                      <td className="py-3 px-4 text-center font-bold text-slate-700">
                        {formatArabicNumber(totalDayEquivalent)} يوم
                      </td>

                      {/* Day money */}
                      <td className="py-3 px-4 font-bold text-emerald-700">
                        {formatCurrency(totalDayMoney, settings.currency)}
                      </td>

                      {/* Note */}
                      <td className="py-3 px-4 text-xs text-slate-600 max-w-xs truncate">
                        {item.note || '-'}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-center no-print">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            id={`edit-workday-${item.id}`}
                            onClick={() => onEditWorkday(item)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                            title="تعديل تفاصيل اليوم"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            id={`delete-workday-${item.id}`}
                            onClick={() => onDeleteWorkday(item.id)}
                            className="p-1.5 rounded-md text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                            title="حذف هذا اليوم"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
