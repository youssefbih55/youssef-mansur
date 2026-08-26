import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON and URL-encoded body parser with generous limit for base64 audio
  app.use(express.json({ limit: '25mb' }));
  app.use(express.urlencoded({ extended: true, limit: '25mb' }));

  // Initialize Gemini client lazily
  let aiClient: GoogleGenAI | null = null;
  function getAI(): GoogleGenAI {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('GEMINI_API_KEY environment variable is not configured');
      }
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
    return aiClient;
  }

  // Health check API
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Voice / Natural Language Assistant for Egyptian Arabic Dialect
  app.post('/api/voice-assistant', async (req, res) => {
    try {
      const { text, audioBase64, mimeType, currentContext } = req.body;

      if (!text && !audioBase64) {
        return res.status(400).json({ error: 'Missing text or audio input' });
      }

      const ai = getAI();
      const todayDate = new Date().toISOString().split('T')[0];

      const systemInstruction = `
أنت المساعد المالي الذكي لتطبيق "حساباتي" لإدارة اليوميات والمصاريف الشخصية.
تتحدث وتفهم اللهجة المصرية العامية البسيطة والودودة بطلاقة، وتتعامل مع العامل أو الموظف بأسلوب مصري أصيل ومحترم (زي: يا باشا، يا غالي، تمام يا فندم، تسلم، عنيا ليك).

تاريخ اليوم الحالي هو: ${todayDate}.
سياق المستخدم الحالي:
- الحساب الحالي: ${currentContext?.accountName || 'الحساب الأساسي'}
- سعر اليومية: ${currentContext?.dailyRate || 150} ${currentContext?.currency || 'ج.م'}
- إجمالي اليوميات المسجلة: ${currentContext?.totalWorkdays || 0}
- إجمالي السلف: ${currentContext?.totalAdvances || 0} ${currentContext?.currency || 'ج.م'}
- إجمالي المصاريف: ${currentContext?.totalExpenses || 0} ${currentContext?.currency || 'ج.م'}
- مستحقات متبقية عند الشركة (التصفية): ${currentContext?.remainingFromCompany || 0} ${currentContext?.currency || 'ج.م'}
- الرصيد الصافي الفعلي المتبقي في جيبه: ${currentContext?.finalPocketBalance || 0} ${currentContext?.currency || 'ج.م'}
- قائمة الحسابات المتاحة: ${JSON.stringify(currentContext?.accountsList || [])}

وظيفتك:
1. فهم كلام المستخدم باللهجة المصرية سواء كان تسجيلاً صوتياً أو نصاً.
2. استخراج العملية المطلوبة بدقة من بين:
   - "add_workday": تسجيل يومية عمل (كاملة dayValue=1 أو نصف يومية dayValue=0.5 أو غياب dayValue=0) مع تحديد إذا كان فيها "سهرة" (hasOvertimeNight=true بـ 0.5 يومية إضافية) والملاحظات والتاريخ (لو قال إمبارح احسب تاريخ الأمس، لو قال النهاردة استخدم ${todayDate}).
   - "add_advance": تسجيل سلفة استلمها من الشركة (المبلغ amount، الملاحظة note، التاريخ date). لو قال "سلفة خمسمية" يبقى 500.
   - "add_expense": تسجيل مصروف شخصي دفعه (المبلغ amount، الفئة category زي: طعام ومشروبات، مواصلات، علاج، فواتير، تسوق، أخرى، الملاحظة note، التاريخ date).
   - "query_summary": استفسار عن الحساب أو التصفية أو الرصيد أو كم متبقي له عند الشركة أو كم أنفق. قم بالرد بالعامية المصرية بوضوح ودقة بناءً على سياق المستخدم.
   - "create_account": طلب إنشاء حساب جديد (مثل: "اعمل حساب جديد لشغل المقاولات"، استخرج accountName).
   - "switch_account": طلب التبديل إلى حساب آخر (مثل: "حول للحساب التاني" أو "افتح حساب الشركة"، استخرج targetAccountName أو targetAccountId).
   - "general_reply": استفسار عام أو دردشة أو توجيه.

يجب أن تكون الإجابة بتنسيق JSON حصراً وتتوافق مع المخطط التالي:
{
  "transcribedText": "النص المفهوم من صوت المستخدم أو النص المدخل",
  "reply": "ردك الودود بالعامية المصرية تشرح فيه اللي اتعمل بالظبط أو تجاوب على سؤاله بالأرقام",
  "action": "add_workday" | "add_advance" | "add_expense" | "query_summary" | "create_account" | "switch_account" | "general_reply",
  "workdayData": {
    "date": "YYYY-MM-DD",
    "worked": true,
    "dayValue": 1, // 1 أو 0.5 أو 0
    "hasOvertimeNight": false, // true لو فيه سهرة
    "overtimeValue": 0.5,
    "note": "يومية عادية / سهرة إضافية"
  },
  "advanceData": {
    "date": "YYYY-MM-DD",
    "amount": 500,
    "note": "سلفة من الشركة"
  },
  "expenseData": {
    "date": "YYYY-MM-DD",
    "amount": 50,
    "category": "طعام ومشروبات",
    "note": "غداء ومشروبات"
  },
  "accountData": {
    "accountName": "اسم الحساب الجديد أو المطلوب"
  }
}
      `.trim();

      const contents: any = [];

      if (audioBase64) {
        contents.push({
          inlineData: {
            mimeType: mimeType || 'audio/webm',
            data: audioBase64,
          },
        });
        contents.push({
          text: text
            ? `حلل هذا التسجيل الصوتي المصحوب بالنص: "${text}" ونفذ العملية المناسبة.`
            : 'اسمع التسجيل الصوتي ده اللي باللهجة المصرية وافهم قصد المستخدم ونفذ العملية المطلوبة.',
        });
      } else {
        contents.push({
          text: `افهم الجملة دي باللهجة المصرية ونفذ المطلوب: "${text}"`,
        });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          temperature: 0.2,
        },
      });

      const responseText = response.text || '{}';
      let parsedResult;
      try {
        parsedResult = JSON.parse(responseText);
      } catch (err) {
        parsedResult = {
          transcribedText: text || 'تم الاستماع للطلب',
          reply: 'تمام يا باشا، تلقيت طلبك.',
          action: 'general_reply',
        };
      }

      res.json({
        success: true,
        data: parsedResult,
      });
    } catch (error: any) {
      console.error('Error in /api/voice-assistant:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'حدث خطأ أثناء معالجة الطلب الصوتي',
      });
    }
  });

  // Vite middleware in dev, static files in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });

  // Graceful shutdown handling for Cloud Run container lifecycle
  const shutdown = () => {
    console.log('Shutting down gracefully...');
    server.close(() => {
      console.log('Server closed.');
      process.exit(0);
    });
    setTimeout(() => {
      process.exit(0);
    }, 5000);
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
