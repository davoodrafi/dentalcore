import React, { useState } from 'react';
import { BookOpen, Check, X, ThumbsUp, AlertCircle, RefreshCw, MessageSquare } from 'lucide-react';

interface CMSItem {
  id: string;
  title?: string;
  type: 'BLOG' | 'REVIEW' | 'FAQ';
  author: string;
  content: string;
  date: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}

const INITIAL_CMS: CMSItem[] = [
  { id: 'cms-1', title: 'علل اصلی تحلیل لثه و پیشگیری از آن در بزرگسالان', type: 'BLOG', author: 'دکتر پارسا بهنیا', content: 'تحلیل لثه یا عقب‌نشینی لثه از عوارض شایع عدم مسواک‌زدن صحیح است. در این مقاله به نقش مهم بیوفیلم ميكروبی پلاك دندانی، جرم‌های زیر لثه و درمان زودهنگام جرم‌گیری عمیق می‌پردازیم...', date: '۱۴۰۵/۰۳/۰۲', status: 'PENDING' },
  { id: 'cms-2', type: 'REVIEW', author: 'نرگس خاقانی (بیمار)', content: 'من برای لمینت و روکش زیبایی دندان پیش خانم دکتر رضاییان اومدم. واقعا کارشون ظریف و بدون درد بود، رفتار شبیه‌سازی پرسنل و منشی‌ها هم عالی بود.', date: '۱۴۰۵/۰۳/۰۳', status: 'PENDING' },
  { id: 'cms-3', title: 'آیا کاشت ایمپلنت با بیماری دیابت منافات دارد؟', type: 'FAQ', author: 'مهرداد سلیمی (کاربر سایت)', content: 'سلام من ۴۵ سالمه و دیابت کنترل‌نشده دارم و چند تا دندان آسیا ندارم. آیا میتونم جراحی کاشت ایمپلنت انجام بدم یا خطرات زیادی داره؟', date: '۱۴۰۵/۰۳/۰۱', status: 'PENDING' },
  { id: 'cms-4', title: 'مراقبت‌های لازم بلافاصله پس از جراحی دندان عقل', type: 'BLOG', author: 'نویسنده سایت (امور سئو)', content: 'بلافاصله پس از جراحی عقل، بر روی ناحیه یخ قرار دهید و از تف کردن مایعات خودداری کنید. این مطلب آموزش بهداشت، به روند تسریع کواگولاسیون خون کمک شایانی خواهد کرد.', date: '۱۴۰۵/۰۲/۲۸', status: 'APPROVED' },
  { id: 'cms-5', type: 'REVIEW', author: 'ناشناس', content: 'هزینه‌های ایمپلنت عالی است اما بابت نوبت‌گیری اینترنتی بهسا کمی دیر جواب پیامک آمد. لطفا بررسی و ارتقا دهید.', date: '۱۴۰۵/۰۲/۲۵', status: 'APPROVED' }
];

export const ContentPanel: React.FC = () => {
  const [cmsList, setCmsList] = useState<CMSItem[]>(() => {
    const saved = localStorage.getItem('behsa_cms');
    return saved ? JSON.parse(saved) : INITIAL_CMS;
  });

  const [filter, setFilter] = useState<'PENDING' | 'APPROVED' | 'REJECTED' | 'ALL'>('PENDING');

  const saveToStore = (newList: CMSItem[]) => {
    setCmsList(newList);
    localStorage.setItem('behsa_cms', JSON.stringify(newList));
  };

  const handleApprove = (id: string) => {
    const updated = cmsList.map(item => item.id === id ? { ...item, status: 'APPROVED' as const } : item);
    saveToStore(updated);
  };

  const handleReject = (id: string) => {
    const updated = cmsList.map(item => item.id === id ? { ...item, status: 'REJECTED' as const } : item);
    saveToStore(updated);
  };

  const filteredItems = cmsList.filter(item => {
    if (filter === 'ALL') return true;
    return item.status === filter;
  });

  return (
    <div className="bg-white dark:bg-[#133F7D]/20 border border-[#E5E4DE] dark:border-[#1B4072] rounded-3xl p-6 shadow-sm animate-in fade-in duration-150">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5 mb-5">
        <div>
          <h2 className="text-base font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-brand-500" />
            سیستم تایید و ممیزی محتوای وبگاه رسمی بهسا (Dental CMS)
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-300 mt-1">تایید مقالات آکادمیک، بازخورد مراجعات و پرسش‌های درمانی کاربران عمومی</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { key: 'PENDING', label: 'در انتظار تایید پزشک معالج 🔍' },
          { key: 'APPROVED', label: 'منتشر شده روی سایت کلینیک ✅' },
          { key: 'REJECTED', label: 'رد شده فاقد کیفیت ❌' },
          { key: 'ALL', label: 'همه رکوردهای محتوایی' }
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setFilter(t.key as any)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border
              ${filter === t.key 
                ? 'bg-brand-500 border-brand-600 text-white shadow-xs' 
                : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
              }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Grid CMS list */}
      <div className="space-y-4">
        {filteredItems.length === 0 ? (
          <div className="text-center py-12 px-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
            <AlertCircle className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-xs text-slate-400 font-bold">موردی جهت ممیزی و تایید در این زبانه یافت نشد</p>
          </div>
        ) : (
          filteredItems.map(item => {
            const isBlog = item.type === 'BLOG';
            const isReview = item.type === 'REVIEW';
            const isFaq = item.type === 'FAQ';

            const getTypeBadge = () => {
              if (isBlog) return { text: '✍️ مقاله علمی دهان', style: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 text-indigo-700 dark:text-indigo-450' };
              if (isReview) return { text: '💬 نظر و بازخورد بیمار', style: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 text-emerald-700 dark:text-emerald-450' };
              return { text: '❓ پرسش درمانی بیمار', style: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 text-amber-700 dark:text-amber-450' };
            };

            const typeInfo = getTypeBadge();

            return (
              <div 
                key={item.id} 
                className="bg-slate-50/50 dark:bg-slate-900/20 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:bg-[#FAF9F6]/35 dark:hover:bg-slate-900/40 transition-colors"
                dir="rtl"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3.5 pb-2.5 border-b border-dotted border-slate-200 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className={`px-2.5 py-0.5 rounded-md border text-[10px] font-bold ${typeInfo.style}`}>
                      {typeInfo.text}
                    </span>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-150">نویسنده: <span className="font-sans font-medium">{item.author}</span></span>
                  </div>
                  
                  <span className="text-[10px] text-slate-400 font-mono" dir="ltr">{item.date}</span>
                </div>

                {item.title && (
                  <h3 className="font-extrabold text-slate-800 dark:text-white text-xs mb-2 leading-relaxed">عنوان: {item.title}</h3>
                )}

                <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-sans mt-1 bg-white/70 dark:bg-slate-900/40 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 max-h-32 overflow-y-auto">
                  {item.content}
                </p>

                {item.status === 'PENDING' && (
                  <div className="flex justify-end gap-2 mt-4 pt-1.5">
                    <button
                      onClick={() => handleReject(item.id)}
                      className="px-3 py-1.5 border border-rose-200 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 rounded-xl font-bold text-[10px] cursor-pointer flex items-center gap-1 transition-all"
                    >
                      <X className="w-3.5 h-3.5" />
                      رد محتوا و بایکوت
                    </button>
                    <button
                      onClick={() => handleApprove(item.id)}
                      className="px-4 py-1.5 bg-[#64CCC5] hover:bg-[#51BDB6] text-[#0F2C59] rounded-xl font-extrabold text-[10px] cursor-pointer flex items-center gap-1 transition-all shadow-xs"
                    >
                      <Check className="w-3.5 h-3.5" />
                      تایید طب و انتشار روی وبسایت
                    </button>
                  </div>
                )}

                {item.status === 'APPROVED' && (
                  <div className="flex items-center justify-end gap-1.5 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold mt-4">
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>مورد تایید پزشک ناظر کلینیک منتشر شده در پورتال اصلی دنتال‌کور بهسا</span>
                  </div>
                )}

                {item.status === 'REJECTED' && (
                  <div className="flex items-center justify-end gap-1.5 text-rose-600 dark:text-rose-400 text-[10px] font-bold mt-4">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>درخواست به بایگانی ارجاع گردید و فاقد استانداردهای استناد پزشکی بهسا است.</span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
