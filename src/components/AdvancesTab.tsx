import React, { useState } from 'react';
import { AdvanceEntry, AppSettings } from '../types';
import { Plus, Trash2, Edit3, HandCoins, AlertCircle, Calendar } from 'lucide-react';
import { formatArabicDate, getArabicDayName, formatCurrency } from '../utils/calculations';

interface AdvancesTabProps {
  advances: AdvanceEntry[];
  settings: AppSettings;
  onAddAdvance: () => void;
  onEditAdvance: (entry: AdvanceEntry) => void;
  onDeleteAdvance: (id: string) => void;
}

export const AdvancesTab: React.FC<AdvancesTabProps> = ({
  advances,
  settings,
  onAddAdvance,
  onEditAdvance,
  onDeleteAdvance,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');

  const sortedAdvances = [...advances]
    .filter((a) => {
      return (
        searchTerm === '' ||
        a.note?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.date.includes(searchTerm)
      );
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const totalSum = sortedAdvances.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <HandCoins className="w-5 h-5 text-amber-600" />
            <span>سجل السلف من الشركة</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            تسجيل كافة السلف والدفعات المستلمة لخصمها من حساب اليوميات وإضافتها للرصيد الكاش
          </p>
        </div>

        <button
          id="btn-add-advance-tab"
          onClick={onAddAdvance}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-bold shadow-xs transition-colors w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة سلفة جديدة</span>
        </button>
      </div>

      {/* Summary Banner */}
      <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-amber-900">إجمالي السلف المسجلة:</span>
          <span className="text-xl font-black text-amber-950">
            {formatCurrency(totalSum, settings.currency)}
          </span>
        </div>
        <span className="text-xs text-amber-800 font-medium">
          {sortedAdvances.length} دفعات / سلف مسجلة
        </span>
      </div>

      {/* Table & Cards */}
      {sortedAdvances.length === 0 ? (
        <div className="bg-white rounded-xl p-8 border border-slate-200 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-slate-600 font-medium">لا توجد سلف مسجلة حتى الآن</p>
          <button
            onClick={onAddAdvance}
            className="inline-flex items-center gap-1 text-amber-700 hover:text-amber-800 text-sm font-bold underline"
          >
            اضغط هنا لتسجيل سلفة جديدة
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-bold text-slate-600">
                  <th className="py-3 px-4">التاريخ واليوم</th>
                  <th className="py-3 px-4">مبلغ السلفة</th>
                  <th className="py-3 px-4">البيان / ملاحظات</th>
                  <th className="py-3 px-4 text-center no-print">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {sortedAdvances.map((adv) => (
                  <tr key={adv.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">
                        {getArabicDayName(adv.date)}
                      </div>
                      <div className="text-xs text-slate-500 font-mono">
                        {adv.date}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-black text-amber-700 text-base">
                      {formatCurrency(adv.amount, settings.currency)}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">
                      {adv.note || 'سلفة نقدية'}
                    </td>
                    <td className="py-3 px-4 text-center no-print">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          id={`edit-advance-${adv.id}`}
                          onClick={() => onEditAdvance(adv)}
                          className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                          title="تعديل السلفة"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          id={`delete-advance-${adv.id}`}
                          onClick={() => onDeleteAdvance(adv.id)}
                          className="p-1.5 rounded-md text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                          title="حذف السلفة"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
