import React, { useState, useRef, useEffect } from 'react';
import { 
  Mic, 
  MicOff, 
  Send, 
  Sparkles, 
  Volume2, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Calendar, 
  HandCoins, 
  ReceiptText, 
  PlusCircle, 
  ArrowLeftRight 
} from 'lucide-react';
import { UserAccount, VoiceAssistantResponse } from '../types';

interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeAccount: UserAccount;
  accounts: UserAccount[];
  stats: {
    totalDays: number;
    totalEarned: number;
    totalAdvances: number;
    remainingFromCompany: number;
    totalExpenses: number;
    finalPocketBalance: number;
  };
  onExecuteAction: (response: VoiceAssistantResponse) => void;
}

interface MessageItem {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  actionSummary?: string;
  actionType?: string;
  timestamp: string;
}

const EGYPTIAN_SUGGESTIONS = [
  'سجلت يومية النهاردة ومعاها سهرة',
  'خدت سلفة 500 جنيه من الشركة',
  'صرفت 50 جنيه غداء ومشروبات',
  'تصفية حسابي كام دلوقتي عند الشركة؟',
  'أنا اشتغلت كام يوم الشهر ده؟',
  'ضيف حساب تاني باسم شغل المقاولات',
  'حول للحساب التاني',
];

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  isOpen,
  onClose,
  activeAccount,
  accounts,
  stats,
  onExecuteAction,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `أهلاً بيك يا باشا! أنا مساعدك الصوتي الذكي في تطبيق حساباتي. اتكلم معايا بأي كلام مصري عادي وأنا هسجل يومياتك، سلفك، ومصاريفك، أو أرد على تصفية حسابك في ثواني. 🎙️`,
      timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll chat
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  // Speak response using browser Web Speech synthesis if available
  const speakText = (textToSpeak: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = 'ar-EG';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Start audio recording
  const startRecording = async () => {
    setErrorText(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        // Stop all audio tracks
        stream.getTracks().forEach((track) => track.stop());

        // Convert blob to base64
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1];
          await processVoiceRequest({ audioBase64: base64Audio, mimeType: 'audio/webm' });
        };
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err: any) {
      console.error('Microphone error:', err);
      setErrorText('تعذر الوصول للمايكروفون. يرجى إعطاء الصلاحية أو كتابة الطلب في خانة النص.');
      setIsRecording(false);
    }
  };

  // Stop audio recording
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Process input through backend
  const processVoiceRequest = async (payload: { text?: string; audioBase64?: string; mimeType?: string }) => {
    setIsLoading(true);
    setErrorText(null);

    const timeStr = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });

    // If text was sent, add to chat immediately
    if (payload.text) {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}`,
          sender: 'user',
          text: payload.text || '',
          timestamp: timeStr,
        },
      ]);
    }

    try {
      const currentContext = {
        accountName: activeAccount.name,
        dailyRate: activeAccount.settings.dailyRate,
        currency: activeAccount.settings.currency,
        totalWorkdays: stats.totalDays,
        totalAdvances: stats.totalAdvances,
        totalExpenses: stats.totalExpenses,
        remainingFromCompany: stats.remainingFromCompany,
        finalPocketBalance: stats.finalPocketBalance,
        accountsList: accounts.map((a) => ({ id: a.id, name: a.name })),
      };

      const res = await fetch('/api/voice-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          currentContext,
        }),
      });

      const json = await res.json();

      if (!json.success || !json.data) {
        throw new Error(json.error || 'حدث خطأ في فهم الطلب');
      }

      const result: VoiceAssistantResponse = json.data;

      // If audio transcription occurred and user didn't see user text yet
      if (!payload.text && result.transcribedText) {
        setMessages((prev) => [
          ...prev,
          {
            id: `msg-${Date.now()}-voice`,
            sender: 'user',
            text: `🎙️ "${result.transcribedText}"`,
            timestamp: timeStr,
          },
        ]);
      }

      // Determine action summary label
      let actionLabel = '';
      if (result.action === 'add_workday') {
        const hasNight = result.workdayData?.hasOvertimeNight;
        actionLabel = hasNight ? 'تم تسجيل يومية مع سهرة إضافية' : 'تم تسجيل اليومية في جدول العمل';
      } else if (result.action === 'add_advance') {
        actionLabel = `تم خصم وتسجيل سلفة بقيمة ${result.advanceData?.amount || 0} ${activeAccount.settings.currency}`;
      } else if (result.action === 'add_expense') {
        actionLabel = `تم تسجيل مصروف بقيمة ${result.expenseData?.amount || 0} ${activeAccount.settings.currency}`;
      } else if (result.action === 'create_account') {
        actionLabel = `تم تجهيز إنشاء حساب: "${result.accountData?.accountName || 'حساب جديد'}"`;
      } else if (result.action === 'switch_account') {
        actionLabel = 'تم التبديل للحساب المطلوب';
      }

      // Add assistant response to chat
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-resp-${Date.now()}`,
          sender: 'assistant',
          text: result.reply || 'تمام يا باشا، تم تنفيذ طلبك.',
          actionSummary: actionLabel,
          actionType: result.action,
          timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);

      // Execute action in the application state
      onExecuteAction(result);

      // Optional voice response readout
      if (result.reply) {
        speakText(result.reply);
      }
    } catch (err: any) {
      console.error('Processing error:', err);
      setErrorText(err.message || 'حدث خطأ في معالجة الصوت، حاول مرة ثانية.');
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-err-${Date.now()}`,
          sender: 'assistant',
          text: 'معلش يا باشا، حصل خطأ بسيط ومفهمتش المطلوب بالظبط، جرب تقولها تاني أو اكتبها.',
          timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
      setInputText('');
    }
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    processVoiceRequest({ text: inputText.trim() });
  };

  const handleChipClick = (suggestion: string) => {
    if (isLoading) return;
    processVoiceRequest({ text: suggestion });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in no-print">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center backdrop-blur-xs">
              <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base">المساعد الصوتي الذكي</h3>
                <span className="text-[11px] bg-emerald-500/40 text-emerald-100 px-2 py-0.5 rounded-full font-medium">
                  لهجة مصرية 🇪🇬
                </span>
              </div>
              <p className="text-xs text-emerald-100/80">
                الحساب النشط: {activeAccount.name}
              </p>
            </div>
          </div>
          <button
            id="close-voice-modal"
            onClick={() => {
              if (isRecording) stopRecording();
              onClose();
            }}
            className="p-1.5 rounded-lg text-emerald-100 hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat / Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50 min-h-[260px] max-h-[360px]">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${
                m.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-2xs ${
                  m.sender === 'user'
                    ? 'bg-emerald-600 text-white rounded-br-xs'
                    : 'bg-white text-slate-800 border border-slate-200 rounded-bl-xs'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="whitespace-pre-line leading-relaxed font-medium">
                    {m.text}
                  </p>
                  {m.sender === 'assistant' && (
                    <button
                      onClick={() => speakText(m.text)}
                      title="استمع للرد الصوتي"
                      className="text-slate-400 hover:text-emerald-700 p-0.5 rounded transition-colors shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Action summary badge if any */}
                {m.actionSummary && (
                  <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center gap-1.5 text-xs text-emerald-700 font-bold bg-emerald-50/80 px-2 py-1 rounded-lg">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>{m.actionSummary}</span>
                  </div>
                )}

                <div
                  className={`text-[10px] mt-1 text-right ${
                    m.sender === 'user' ? 'text-emerald-200' : 'text-slate-400'
                  }`}
                >
                  {m.timestamp}
                </div>
              </div>
            </div>
          ))}

          {/* Loading indicator */}
          {isLoading && (
            <div className="flex items-center gap-2 text-slate-500 text-xs bg-white p-3 rounded-xl border border-slate-200 w-fit">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
              <span>جاري الفهم وحساب المعاملة باللهجة المصرية...</span>
            </div>
          )}

          <div ref={chatBottomRef} />
        </div>

        {/* Egyptian Dialect Quick Suggestions */}
        <div className="px-4 py-2 bg-slate-100/90 border-t border-slate-200">
          <div className="text-[11px] font-bold text-slate-600 mb-1.5 flex items-center gap-1">
            <span>جرب تقوله بالمصري:</span>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {EGYPTIAN_SUGGESTIONS.map((sug, idx) => (
              <button
                key={idx}
                onClick={() => handleChipClick(sug)}
                disabled={isLoading || isRecording}
                className="text-xs whitespace-nowrap bg-white hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200 font-medium transition-colors shadow-2xs"
              >
                {sug}
              </button>
            ))}
          </div>
        </div>

        {/* Error Alert */}
        {errorText && (
          <div className="mx-4 mt-2 p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorText}</span>
          </div>
        )}

        {/* Recording Visualizer & Voice Trigger */}
        <div className="p-4 bg-white border-t border-slate-200 space-y-3">
          <div className="flex flex-col items-center justify-center">
            {isRecording ? (
              <div className="flex flex-col items-center gap-2 py-1">
                <button
                  id="stop-recording-btn"
                  onClick={stopRecording}
                  className="w-16 h-16 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg shadow-rose-200 animate-pulse hover:bg-rose-700 transition-all cursor-pointer"
                >
                  <MicOff className="w-7 h-7" />
                </button>
                <span className="text-xs font-bold text-rose-600 animate-pulse">
                  سامعك يا باشا.. انقر لإيقاف التسجيل
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1.5">
                <button
                  id="start-recording-btn"
                  onClick={startRecording}
                  disabled={isLoading}
                  className="w-14 h-14 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-md shadow-emerald-200 hover:scale-105 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                  title="انقر وتحدث"
                >
                  <Mic className="w-6 h-6" />
                </button>
                <span className="text-xs font-bold text-slate-600">
                  انقر وتحدث بالمصري
                </span>
              </div>
            )}
          </div>

          {/* Text Input Fallback */}
          <form onSubmit={handleSendText} className="flex items-center gap-2">
            <input
              id="voice-text-input"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="أو اكتب طلبك هنا (مثال: سجلت يومية وسهرة)"
              disabled={isLoading || isRecording}
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 disabled:bg-slate-100"
            />
            <button
              id="voice-send-btn"
              type="submit"
              disabled={!inputText.trim() || isLoading || isRecording}
              className="px-4 py-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 transition-colors flex items-center justify-center cursor-pointer"
            >
              <Send className="w-4 h-4 rtl:rotate-180" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
