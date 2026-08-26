import React, { useState } from 'react';
import { UserAccount, AppSettings } from '../types';
import { 
  Users, 
  Plus, 
  Check, 
  Trash2, 
  Edit2, 
  X, 
  DollarSign, 
  Briefcase,
  Layers
} from 'lucide-react';
import { ACCOUNT_COLORS, createSecondAccount } from '../utils/storage';
import { formatCurrency } from '../utils/calculations';

interface AccountsModalProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: UserAccount[];
  activeAccountId: string;
  onSelectAccount: (accountId: string) => void;
  onCreateAccount: (name: string, dailyRate: number, currency: string, color: string) => void;
  onUpdateAccount: (accountId: string, name: string, dailyRate: number, currency: string, color: string) => void;
  onDeleteAccount: (accountId: string) => void;
}

export const AccountsModal: React.FC<AccountsModalProps> = ({
  isOpen,
  onClose,
  accounts,
  activeAccountId,
  onSelectAccount,
  onCreateAccount,
  onUpdateAccount,
  onDeleteAccount,
}) => {
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);

  // Form State
  const [accountName, setAccountName] = useState('');
  const [dailyRate, setDailyRate] = useState(180);
  const [currency, setCurrency] = useState('ج.م');
  const [selectedColor, setSelectedColor] = useState('indigo');

  if (!isOpen) return null;

  const handleStartAdd = () => {
    setEditingAccountId(null);
    setAccountName(`حساب ثانٍ (${accounts.length + 1})`);
    setDailyRate(180);
    setCurrency('ج.م');
    setSelectedColor('indigo');
    setIsAddingNew(true);
  };

  const handleStartEdit = (account: UserAccount) => {
    setIsAddingNew(false);
    setEditingAccountId(account.id);
    setAccountName(account.name);
    setDailyRate(account.settings.dailyRate);
    setCurrency(account.settings.currency);
    setSelectedColor(account.color || 'emerald');
  };

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountName.trim()) return;

    if (isAddingNew) {
      onCreateAccount(accountName.trim(), Number(dailyRate) || 150, currency, selectedColor);
      setIsAddingNew(false);
    } else if (editingAccountId) {
      onUpdateAccount(editingAccountId, accountName.trim(), Number(dailyRate) || 150, currency, selectedColor);
      setEditingAccountId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in no-print">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[90vh] overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">إدارة الحسابات المتعددة</h3>
              <p className="text-xs text-slate-500 font-medium">التبديل بين حسابات العمل والشركات</p>
            </div>
          </div>
          <button
            id="close-accounts-modal-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-4 max-h-[60vh]">
          {/* Add / Edit Form */}
          {(isAddingNew || editingAccountId) && (
            <form onSubmit={handleSaveAccount} className="p-4 bg-indigo-50/60 border border-indigo-200 rounded-xl space-y-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-indigo-100">
                <h4 className="text-sm font-bold text-indigo-950">
                  {isAddingNew ? 'إضافة حساب جديد' : 'تعديل بيانات الحساب'}
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingNew(false);
                    setEditingAccountId(null);
                  }}
                  className="text-xs text-indigo-700 font-semibold hover:underline"
                >
                  إلغاء
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  اسم الحساب أو جهة العمل:
                </label>
                <input
                  type="text"
                  required
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder="مثلاً: شركة المقاولات، شغل خاص، ورشة 2"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    سعر اليومية الأساسي:
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="5"
                    required
                    value={dailyRate}
                    onChange={(e) => setDailyRate(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    العملة:
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    <option value="ج.م">جنيه مصري (ج.م)</option>
                    <option value="ر.س">ريال سعودي (ر.س)</option>
                    <option value="د.إ">درهم إماراتي (د.إ)</option>
                    <option value="د.ك">دينار كويتي (د.ك)</option>
                    <option value="$">دولار ($)</option>
                  </select>
                </div>
              </div>

              {/* Color selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  لون تمييز الحساب:
                </label>
                <div className="flex gap-2">
                  {ACCOUNT_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedColor(c.id)}
                      className={`w-7 h-7 rounded-full ${c.bg} flex items-center justify-center transition-transform ${
                        selectedColor === c.id ? 'ring-2 ring-offset-2 ring-slate-800 scale-110' : 'opacity-80 hover:opacity-100'
                      }`}
                    >
                      {selectedColor === c.id && <Check className="w-4 h-4 text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-colors"
                >
                  {isAddingNew ? 'إنشاء الحساب الآن' : 'حفظ التعديلات'}
                </button>
              </div>
            </form>
          )}

          {/* Accounts List */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-600 px-1">
              <span>الحسابات الحالية ({accounts.length})</span>
              {!isAddingNew && !editingAccountId && (
                <button
                  id="add-new-account-btn"
                  onClick={handleStartAdd}
                  className="flex items-center gap-1 text-indigo-700 hover:text-indigo-800 font-bold bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200 hover:bg-indigo-100 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة حساب ثانٍ / جديد</span>
                </button>
              )}
            </div>

            {accounts.map((acc) => {
              const isActive = acc.id === activeAccountId;
              const colorDef = ACCOUNT_COLORS.find((c) => c.id === acc.color) || ACCOUNT_COLORS[0];

              return (
                <div
                  key={acc.id}
                  className={`p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                    isActive
                      ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                      : 'bg-white text-slate-800 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div
                    onClick={() => {
                      onSelectAccount(acc.id);
                      onClose();
                    }}
                    className="flex items-center gap-3 flex-1 cursor-pointer"
                  >
                    <div
                      className={`w-3.5 h-3.5 rounded-full shrink-0 ${colorDef.bg} ${
                        isActive ? 'ring-2 ring-white/50' : ''
                      }`}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">{acc.name}</span>
                        {isActive && (
                          <span className="text-[10px] bg-emerald-500 text-white px-2 py-0.5 rounded-full font-bold">
                            النشط حالياً
                          </span>
                        )}
                      </div>
                      <div className={`text-xs flex items-center gap-3 mt-0.5 ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>
                        <span>اليومية: {formatCurrency(acc.settings.dailyRate, acc.settings.currency)}</span>
                        <span>•</span>
                        <span>اليوميات: {acc.workdays?.length || 0}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5">
                    {!isActive && (
                      <button
                        onClick={() => {
                          onSelectAccount(acc.id);
                          onClose();
                        }}
                        className="px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-lg border border-indigo-200 transition-colors"
                      >
                        تفعيل
                      </button>
                    )}
                    <button
                      onClick={() => handleStartEdit(acc)}
                      title="تعديل الحساب"
                      className={`p-1.5 rounded-lg transition-colors ${
                        isActive
                          ? 'text-slate-300 hover:bg-slate-800'
                          : 'text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    {accounts.length > 1 && (
                      <button
                        onClick={() => {
                          if (window.confirm(`هل أنت متأكد من حذف "${acc.name}" وجميع بياناته؟`)) {
                            onDeleteAccount(acc.id);
                          }
                        }}
                        title="حذف الحساب"
                        className={`p-1.5 rounded-lg transition-colors ${
                          isActive
                            ? 'text-rose-400 hover:bg-slate-800'
                            : 'text-rose-500 hover:bg-rose-50'
                        }`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500 font-medium">
            بيانات كل حساب محفوظة ومستقلة تماماً
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-lg transition-colors"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
