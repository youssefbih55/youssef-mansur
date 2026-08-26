import React, { useState, useEffect } from 'react';
import { WorkDayEntry, AdvanceEntry, ExpenseEntry, AppSettings } from '../types';
import { X, Check, Moon, DollarSign, Calendar, Tag, Building2, RotateCcw } from 'lucide-react';
import { getTodayDateString } from '../utils/storage';

// --- WORKDAY MODAL ---
interface WorkdayModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: Partial<WorkDayEntry>) => void;
  initialData?: WorkDayEntry | null;
  settings: AppSettings;
}

export const WorkdayModal: React.FC<WorkdayModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  settings,
}) => {
  const [date, setDate] = useState<string>(getTodayDateString());
  const [dayType, setDayType] = useState<'full' | 'half' | 'none'>('full');
  const [hasOvertimeNight, setHasOvertimeNight] = useState<boolean>(false);
  const [customRate, setCustomRate] = useState<string>('');
  const [note, setNote] = useState<string>('');

  useEffect(() => {
    if (initialData) {
      setDate(initialData.date);
      if (!initialData.worked || initialData.dayValue === 0) {
        setDayType('none');
      } else if (initialData.dayValue === 0.5) {
        setDayType('half');
      } else {
        setDayType('full');
      }
      setHasOvertimeNight(initialData.hasOvertimeNight || false);
      setCustomRate(initialData.dailyRate ? String(initialData.dailyRate) : '');
      setNote(initialData.note || '');
    } else {
      setDate(getTodayDateString());
      setDayType('full');
      setHasOvertimeNight(false);
      setCustomRate('');
      setNote('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const worked = dayType !== 'none';
    const dayValue = dayType === 'full' ? 1 : dayType === 'half' ? 0.5 : 0;
    const overtimeValue = hasOvertimeNight ? 0.5 : 0;

    onSave({
      date,
      worked,
      dayValue,
      hasOvertimeNight,
      overtimeValue,
      dailyRate: customRate ? Number(customRate) : undefined,
      note,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">
            {initialData ? 'تعديل بيانات اليومية' : 'تسجيل يومية عمل جديدة'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4 text-sm">
          {/* Date Picker */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              التاريخ
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Work Status Choice */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              حالة العمل في هذا اليوم
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setDayType('full')}
                className={`py-2 px-3 rounded-lg border text-xs font-bold transition-colors ${
                  dayType === 'full'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                يوم كامل (1.0)
              </button>
              <button
                type="button"
                onClick={() => setDayType('half')}
                className={`py-2 px-3 rounded-lg border text-xs font-bold transition-colors ${
                  dayType === 'half'
                    ? 'bg-amber-600 text-white border-amber-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                نصف يوم (0.5)
              </button>
              <button
                type="button"
                onClick={() => setDayType('none')}
                className={`py-2 px-3 rounded-lg border text-xs font-bold transition-colors ${
                  dayType === 'none'
                    ? 'bg-slate-700 text-white border-slate-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                إجازة / غياب (0)
              </button>
            </div>
          </div>

          {/* Overtime Night Shift */}
          <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Moon className="w-5 h-5 text-indigo-600" />
              <div>
                <div className="font-bold text-indigo-950 text-xs">سهرة إضافية</div>
                <div className="text-[11px] text-indigo-700">تُحسب السهرة بنصف يومية (+0.5)</div>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={hasOvertimeNight}
                onChange={(e) => setHasOvertimeNight(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
          </div>

          {/* Custom daily rate override if any */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              سعر اليومية لهذا اليوم (اختياري - افتراضياً {settings.dailyRate} {settings.currency})
            </label>
            <input
              type="number"
              min="0"
              step="any"
              placeholder={`افتراضي (${settings.dailyRate})`}
              value={customRate}
              onChange={(e) => setCustomRate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Note */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              ملاحظات أو موقع العمل (اختياري)
            </label>
            <input
              type="text"
              placeholder="مثال: موقع العاصمة، شغل صبة، إلخ"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Submit */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold shadow-xs"
            >
              حفظ اليومية
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- ADVANCE MODAL ---
interface AdvanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: Partial<AdvanceEntry>) => void;
  initialData?: AdvanceEntry | null;
  settings: AppSettings;
}

export const AdvanceModal: React.FC<AdvanceModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  settings,
}) => {
  const [date, setDate] = useState<string>(getTodayDateString());
  const [amount, setAmount] = useState<string>('');
  const [note, setNote] = useState<string>('');

  useEffect(() => {
    if (initialData) {
      setDate(initialData.date);
      setAmount(String(initialData.amount));
      setNote(initialData.note || '');
    } else {
      setDate(getTodayDateString());
      setAmount('');
      setNote('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;

    onSave({
      date,
      amount: Number(amount),
      note: note || 'سلفة أسبوعية',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">
            {initialData ? 'تعديل بيانات السلفة' : 'تسجيل سلفة جديدة من الشركة'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4 text-sm">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              مبلغ السلفة ({settings.currency})
            </label>
            <input
              type="number"
              step="any"
              min="1"
              required
              autoFocus
              placeholder="مثال: 500"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full text-lg font-bold bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              تاريخ استلام السلفة
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              البيان / ملاحظات (اختياري)
            </label>
            <input
              type="text"
              placeholder="مثال: سلفة الأسبوع الأول، تحويل كاش"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-xs"
            >
              حفظ السلفة
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- EXPENSE MODAL ---
interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: Partial<ExpenseEntry>) => void;
  initialData?: ExpenseEntry | null;
  settings: AppSettings;
}

export const ExpenseModal: React.FC<ExpenseModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  settings,
}) => {
  const [date, setDate] = useState<string>(getTodayDateString());
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>('طعام ومشروبات');
  const [note, setNote] = useState<string>('');

  const categories = ['طعام ومشروبات', 'مواصلات', 'شحن وفواتير', 'عائلة وبيت', 'أخرى'];

  useEffect(() => {
    if (initialData) {
      setDate(initialData.date);
      setAmount(String(initialData.amount));
      setCategory(initialData.category || 'طعام ومشروبات');
      setNote(initialData.note || '');
    } else {
      setDate(getTodayDateString());
      setAmount('');
      setCategory('طعام ومشروبات');
      setNote('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;

    onSave({
      date,
      amount: Number(amount),
      category,
      note,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">
            {initialData ? 'تعديل المصروف' : 'تسجيل مصروف شخصي جديد'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4 text-sm">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              مبلغ المصروف ({settings.currency})
            </label>
            <input
              type="number"
              step="any"
              min="0.5"
              required
              autoFocus
              placeholder="مثال: 50"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full text-lg font-bold bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              تاريخ الصرف
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              فئة المصروف
            </label>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                    category === cat
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              التفاصيل / ملاحظة (اختياري)
            </label>
            <input
              type="text"
              placeholder="مثال: غداء ومشروبات، بنزين، كارت شحن"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-xs"
            >
              حفظ المصروف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- SETTINGS MODAL ---
interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSaveSettings: (settings: AppSettings) => void;
  onResetData: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  onResetData,
}) => {
  const [dailyRate, setDailyRate] = useState<string>(String(settings.dailyRate));
  const [currency, setCurrency] = useState<string>(settings.currency);
  const [companyName, setCompanyName] = useState<string>(settings.companyName);
  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);

  useEffect(() => {
    setDailyRate(String(settings.dailyRate));
    setCurrency(settings.currency);
    setCompanyName(settings.companyName);
  }, [settings, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      dailyRate: Number(dailyRate) || 150,
      currency: currency.trim() || 'ج.م',
      companyName: companyName.trim() || 'الشركة',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <h3 className="text-base font-bold text-slate-900">إعدادات الحساب وسعر اليومية</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4 text-sm">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              سعر اليومية الأساسي ({currency})
            </label>
            <input
              type="number"
              step="any"
              min="1"
              required
              value={dailyRate}
              onChange={(e) => setDailyRate(e.target.value)}
              className="w-full text-lg font-bold bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              تُحسب السهرة الإضافية تلقائياً بنصف هذا المبلغ ({Number(dailyRate || 0) * 0.5} {currency})
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              رمز العملة
            </label>
            <div className="flex gap-2 mb-2">
              {['ج.م', 'ر.س', 'د.إ', 'د.ك', 'دولار'].map((curr) => (
                <button
                  type="button"
                  key={curr}
                  onClick={() => setCurrency(curr)}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold border ${
                    currency === curr
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              اسم الشركة أو جهة العمل
            </label>
            <input
              type="text"
              placeholder="مثال: شركة المقاولات الحديثة"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Reset / Clear Data */}
          <div className="pt-3 border-t border-slate-100">
            {!showResetConfirm ? (
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="text-xs text-rose-600 hover:text-rose-800 font-bold inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إعادة ضبط البيانات إلى البيانات الافتراضية</span>
              </button>
            ) : (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl space-y-2 text-xs">
                <p className="font-bold text-rose-900">هل أنت متأكد من إعادة ضبط البيانات؟</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetData();
                      setShowResetConfirm(false);
                      onClose();
                    }}
                    className="px-3 py-1 bg-rose-600 text-white font-bold rounded-md"
                  >
                    نعم، أعد الضبط
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowResetConfirm(false)}
                    className="px-3 py-1 bg-slate-200 text-slate-700 font-bold rounded-md"
                  >
                    تراجع
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold shadow-xs"
            >
              حفظ التعديلات
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
