import React, { useState } from 'react';
import { ExpenseEntry, AppSettings } from '../types';
import { Plus, Trash2, Edit3, ReceiptText, AlertCircle, Tag } from 'lucide-react';
import { formatArabicDate, getArabicDayName, formatCurrency } from '../utils/calculations';

interface ExpensesTabProps {
  expenses: ExpenseEntry[];
  settings: AppSettings;
  onAddExpense: () => void;
  onEditExpense: (entry: ExpenseEntry) => void;
  onDeleteExpense: (id: string) => void;
}

export const ExpensesTab: React.FC<ExpensesTabProps> = ({
  expenses,
  settings,
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const categories = ['طعام ومشروبات', 'مواصلات', 'شحن وفواتير', 'عائلة وبيت', 'أخرى'];

  const filteredExpenses = [...expenses]
    .filter((exp) => {
      const matchCategory = selectedCategory === 'all' || exp.category === selectedCategory;
      const matchSearch =
        searchTerm === '' ||
        exp.note?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        exp.date.includes(searchTerm);
      return matchCategory && matchSearch;
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const totalSum = filteredExpenses.reduce((acc, curr) => acc + (Number(curr.amount) || 0), 0);

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ReceiptText className="w-5 h-5 text-rose-600" />
            <span>سجل المصاريف الشخصية</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            تسجيل مصروفاتك اليومية لمعرفة أين ذهبت أموالك وحساب ما تبقى معك في جيبك
          </p>
        </div>

        <button
          id="btn-add-expense-tab"
          onClick={onAddExpense}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold shadow-xs transition-colors w-full sm:w-auto justify-center"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة مصروف جديد</span>
        </button>
      </div>

      {/* Summary and Filter Bar */}
      <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-rose-900">إجمالي المصاريف:</span>
          <span className="text-xl font-black text-rose-950">
            {formatCurrency(totalSum, settings.currency)}
          </span>
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
              selectedCategory === 'all'
                ? 'bg-rose-600 text-white'
                : 'bg-white text-rose-800 border border-rose-200 hover:bg-rose-100'
            }`}
          >
            الكل
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                selectedCategory === cat
                  ? 'bg-rose-600 text-white'
                  : 'bg-white text-rose-800 border border-rose-200 hover:bg-rose-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Table & Cards */}
      {filteredExpenses.length === 0 ? (
        <div className="bg-white rounded-xl p-8 border border-slate-200 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-slate-600 font-medium">لا توجد مصاريف مسجلة لهذا التحديد</p>
          <button
            onClick={onAddExpense}
            className="inline-flex items-center gap-1 text-rose-700 hover:text-rose-800 text-sm font-bold underline"
          >
            اضغط هنا لتسجيل مصروف الآن
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-bold text-slate-600">
                  <th className="py-3 px-4">التاريخ واليوم</th>
                  <th className="py-3 px-4">المبلغ</th>
                  <th className="py-3 px-4">الفئة</th>
                  <th className="py-3 px-4">التفاصيل / ملاحظات</th>
                  <th className="py-3 px-4 text-center no-print">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredExpenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">
                        {getArabicDayName(exp.date)}
                      </div>
                      <div className="text-xs text-slate-500 font-mono">
                        {exp.date}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-black text-rose-700 text-base">
                      {formatCurrency(exp.amount, settings.currency)}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-800 border border-slate-200">
                        <Tag className="w-3 h-3 text-slate-500" />
                        {exp.category || 'عام'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">
                      {exp.note || '-'}
                    </td>
                    <td className="py-3 px-4 text-center no-print">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          id={`edit-expense-${exp.id}`}
                          onClick={() => onEditExpense(exp)}
                          className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                          title="تعديل المصروف"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          id={`delete-expense-${exp.id}`}
                          onClick={() => onDeleteExpense(exp.id)}
                          className="p-1.5 rounded-md text-rose-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                          title="حذف المصروف"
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
