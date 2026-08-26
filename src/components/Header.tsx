import React from 'react';
import { AppSettings, UserAccount } from '../types';
import { 
  Wallet, 
  Settings, 
  Printer, 
  DollarSign, 
  Layers, 
  Sparkles,
  ChevronDown,
  Plus
} from 'lucide-react';
import { formatCurrency } from '../utils/calculations';
import { ACCOUNT_COLORS } from '../utils/storage';

interface HeaderProps {
  settings: AppSettings;
  activeAccount: UserAccount;
  accounts: UserAccount[];
  onOpenSettings: () => void;
  onOpenPrint: () => void;
  onOpenAccountsModal: () => void;
  onOpenVoiceAssistant: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  activeAccount,
  accounts,
  onOpenSettings,
  onOpenPrint,
  onOpenAccountsModal,
  onOpenVoiceAssistant,
}) => {
  const colorDef = ACCOUNT_COLORS.find((c) => c.id === activeAccount.color) || ACCOUNT_COLORS[0];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-slate-900 leading-tight">
                  حساباتي الشخصية
                </h1>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                اليوميات • السلف • المصاريف • التصفية
              </p>
            </div>
          </div>

          {/* Mobile Fast Action Buttons */}
          <div className="flex items-center gap-1.5 sm:hidden">
            <button
              id="mobile-voice-btn"
              onClick={onOpenVoiceAssistant}
              aria-label="المساعد الصوتي"
              className="p-2 rounded-lg text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors border border-emerald-200"
              title="المساعد الصوتي بالمصري"
            >
              <Sparkles className="w-4 h-4 text-emerald-600" />
            </button>
            <button
              id="mobile-accounts-btn"
              onClick={onOpenAccountsModal}
              aria-label="تبديل وإضافة حسابات"
              className="p-2 rounded-lg text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-colors border border-indigo-200"
              title="إدارة الحسابات"
            >
              <Layers className="w-4 h-4" />
            </button>
            <button
              id="mobile-settings-btn"
              onClick={onOpenSettings}
              aria-label="إعدادات الحساب"
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200"
              title="الإعدادات وسعر اليومية"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Account Switcher & Actions */}
        <div className="flex items-center flex-wrap gap-2 w-full sm:w-auto justify-end">
          {/* Account Selector Pill */}
          <button
            id="header-account-selector-btn"
            onClick={onOpenAccountsModal}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-50/80 text-indigo-900 border border-indigo-200 text-xs sm:text-sm font-bold hover:bg-indigo-100 transition-colors"
            title="انقر للتبديل بين الحسابات أو إضافة حساب ثانٍ"
          >
            <div className={`w-2.5 h-2.5 rounded-full ${colorDef.bg}`} />
            <span className="max-w-[140px] truncate">{activeAccount.name}</span>
            <span className="text-[11px] bg-indigo-200/80 text-indigo-900 px-1.5 py-0.2 rounded font-medium">
              {accounts.length > 1 ? `${accounts.length} حسابات` : 'حساب 1'}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-indigo-600" />
          </button>

          {/* Daily Rate badge */}
          <button
            id="header-daily-rate-btn"
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs sm:text-sm font-semibold hover:bg-emerald-100 transition-colors"
            title="انقر لتعديل سعر اليومية"
          >
            <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">سعر اليومية:</span>
            <span className="text-emerald-950 font-bold">
              {formatCurrency(settings.dailyRate, settings.currency)}
            </span>
          </button>

          {/* Desktop Print */}
          <button
            id="desktop-print-btn"
            onClick={onOpenPrint}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 text-xs sm:text-sm font-medium transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة التصفية</span>
          </button>

          {/* Desktop Settings */}
          <button
            id="desktop-settings-btn"
            onClick={onOpenSettings}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 text-xs sm:text-sm font-medium transition-colors"
          >
            <Settings className="w-4 h-4" />
            <span>الإعدادات</span>
          </button>
        </div>
      </div>
    </header>
  );
};
