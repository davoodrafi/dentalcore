import React, { useState, useEffect } from 'react';
import { 
  Settings, ShieldAlert, Check, RefreshCw, Key, Database, Bell, 
  Calendar, Trash2, Plus, Search, RotateCcw, AlertTriangle, Layers, Users2
} from 'lucide-react';
import { DEFAULT_OFFICIAL_HOLIDAYS } from '../utils/jalali';
import { OfficialHoliday } from '../types';

export const SettingsPanel: React.FC = () => {
  // General configs
  const [gatewayUrl, setGatewayUrl] = useState('https://api.kavenegar.com/v1/behsa/sms');
  const [chairsCount, setChairsCount] = useState('4');
  const [consultRate, setConsultRate] = useState('2500000');
  const [allowPublicBooking, setAllowPublicBooking] = useState(true);
  const [backupSchedule, setBackupSchedule] = useState('EVERY_MIDNIGHT');
  const [isSaved, setIsSaved] = useState(false);

  // Holidays state management
  const [holidays, setHolidays] = useState<OfficialHoliday[]>([]);
  const [holidaySearch, setHolidaySearch] = useState('');
  const [yearFilter, setYearFilter] = useState<string>('1405'); // Default to current Jalali year

  // Form states for adding custom holiday
  const [addYear, setAddYear] = useState('1405');
  const [addMonth, setAddMonth] = useState('01');
  const [addDay, setAddDay] = useState('01');
  const [addOccasion, setAddOccasion] = useState('');
  const [addType, setAddType] = useState<'OFFICIAL' | 'CLINIC'>('CLINIC');

  useEffect(() => {
    const saved = localStorage.getItem('behsa_holidays');
    if (saved) {
      const parsed: OfficialHoliday[] = JSON.parse(saved);
      let changed = false;
      let sanitized = parsed.map(h => {
        if (typeof h.occasion === 'string' && (/\((تعطیل )?قمری\)/.test(h.occasion) || /- (تعطیل )?قمری/.test(h.occasion) || h.occasion.includes('مظهر اقتدار ملی'))) {
          changed = true;
          return {
            ...h,
            occasion: h.occasion
              .replace(/\s?\((تعطیل\s)?قمری\)/g, '')
              .replace(/\s?-\s?(تعطیل\s)?قمری/g, '')
              .replace(/\s?مظهر اقتدار ملی/g, '')
              .trim()
          };
        }
        return h;
      });

      // Check if past year holidays (1400-1404) are missing
      const hasPastYears = sanitized.some((h: any) => h.date && h.date.startsWith('1400/'));
      if (!hasPastYears) {
        const pastHolidays = (DEFAULT_OFFICIAL_HOLIDAYS as OfficialHoliday[]).filter(item => {
          const yearStr = item.date.split('/')[0];
          return ['1400', '1401', '1402', '1403', '1404'].includes(yearStr);
        });
        sanitized = [...pastHolidays, ...sanitized];
        changed = true;
      }

      if (changed) {
        setHolidays(sanitized);
        localStorage.setItem('behsa_holidays', JSON.stringify(sanitized));
      } else {
        setHolidays(parsed);
      }
    } else {
      setHolidays(DEFAULT_OFFICIAL_HOLIDAYS as OfficialHoliday[]);
      localStorage.setItem('behsa_holidays', JSON.stringify(DEFAULT_OFFICIAL_HOLIDAYS));
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleAddHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addOccasion.trim()) return;

    const formattedDate = `${addYear}/${addMonth}/${addDay}`;
    
    // Check duplication
    const isDuplicate = holidays.some(h => h.date === formattedDate);
    if (isDuplicate) {
      alert(`تاریخ ${formattedDate} از قبل به عنوان تعطیلی در سیستم ثبت گردیده است.`);
      return;
    }

    const newHoliday: OfficialHoliday = {
      id: `h-custom-${Date.now()}`,
      date: formattedDate,
      occasion: addOccasion,
      type: addType
    };

    const updated = [newHoliday, ...holidays].sort((a, b) => b.date.localeCompare(a.date));
    setHolidays(updated);
    localStorage.setItem('behsa_holidays', JSON.stringify(updated));
    setAddOccasion('');
    
    // Dispatch storage event for live calendar reactivity
    window.dispatchEvent(new Event('storage'));
  };

  const handleDeleteHoliday = (id: string, date: string, occasion: string) => {
    if (confirm(`آیا از خروج تاریخ ${date} (${occasion}) از حالت تعطیلی و بازگشایی نوبت‌دهی اطمینان دارید؟`)) {
      const updated = holidays.filter(h => h.id !== id);
      setHolidays(updated);
      localStorage.setItem('behsa_holidays', JSON.stringify(updated));
      window.dispatchEvent(new Event('storage'));
    }
  };

  const handleResetHolidays = () => {
    if (confirm('هشدار: آیا مایلید لیست تعطیلات کلینیک را به تقویم رسمی و پیش‌فرض اولیه کشور (سالهای ۱۴۰۵ تا ۱۴۱۰) بازگردانید؟ تمامی تعطیلات سفارشی حذف می‌شوند.')) {
      setHolidays(DEFAULT_OFFICIAL_HOLIDAYS as OfficialHoliday[]);
      localStorage.setItem('behsa_holidays', JSON.stringify(DEFAULT_OFFICIAL_HOLIDAYS));
      window.dispatchEvent(new Event('storage'));
    }
  };

  // Filter holidays
  const filteredHolidays = holidays.filter(h => {
    const matchesSearch = h.occasion.toLowerCase().includes(holidaySearch.toLowerCase()) || 
                          h.date.includes(holidaySearch);
    
    if (yearFilter === 'CLINIC') {
      return matchesSearch && h.type === 'CLINIC';
    } else if (yearFilter === 'ALL') {
      return matchesSearch;
    } else {
      return matchesSearch && h.date.startsWith(yearFilter);
    }
  });

  return (
    <div className="space-y-6" dir="rtl">
      {/* SECTION 1: GENERAL APP SETTINGS */}
      <div className="bg-white dark:bg-[#133F7D]/20 border border-[#E5E4DE] dark:border-[#1B4072] rounded-3xl p-6 shadow-sm animate-in fade-in duration-150">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5 mb-5 font-sans">
          <div>
            <h2 className="text-base font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
              <Settings className="w-5 h-5 text-brand-500" />
              تنظیمات عمومی پلتفرم دنتال‌کور و درگاه کلینیک بهسا
            </h2>
            <p className="text-xs text-slate-400 dark:text-slate-300 mt-1">پیکربندی سیستم یکپارچه نوبت‌دهی عمومی، درگاه وب‌سرویس پیامکی و دیتابیس</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-200 block mb-1">آدرس درگاه وب‌سرویس پیامکی (SMS Gateway API):</label>
              <input
                type="text"
                value={gatewayUrl}
                onChange={e => setGatewayUrl(e.target.value)}
                className="w-full text-xs h-10 px-3 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none font-mono text-left"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-200 block mb-1">تعداد یونیت‌های دندانپزشکی فعال (Chairs Count):</label>
              <select
                value={chairsCount}
                onChange={e => setChairsCount(e.target.value)}
                className="w-full text-xs h-10 px-3 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none font-mono font-bold"
              >
                <option value="2">۲ یونیت فعال</option>
                <option value="4">۴ یونیت فعال همزمان (پیش‌فرض کلینیک بهسا)</option>
                <option value="6">۶ یونیت جراحی و ایمپلنت</option>
                <option value="8">۸ یونیت پیشرفته بیمارستانی</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-200 block mb-1">تعرفه ویزیت و ویزیت تخصصی مشاوره عمومی (ریال):</label>
              <input
                type="text"
                value={consultRate}
                onChange={e => setConsultRate(e.target.value)}
                className="w-full text-xs h-10 px-3 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none font-mono font-bold text-left"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-slate-200 block mb-1">بازه زمانی پشتیبان‌گیری خودکار پایگاه داده:</label>
              <select
                value={backupSchedule}
                onChange={e => setBackupSchedule(e.target.value)}
                className="w-full text-xs h-10 px-3 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none font-bold"
              >
                <option value="EVERY_HOUR">هر ساعت روی سرور پشتیبان با رمزنگاری</option>
                <option value="EVERY_MIDNIGHT">نیمه‌شب‌ها به صورت آفلاین خودکار (توصیه شده)</option>
                <option value="EVERY_WEEK">هفتگی روی فضای ابری کلاود</option>
              </select>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex gap-2.5 items-start">
              <div className="w-8 h-8 rounded-lg bg-brand-500/15 flex items-center justify-center text-brand-600 mt-0.5">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-800 dark:text-white">امکان رزرو نوبت آنلاین توسط عموم بیماران</h4>
                <p className="text-[10px] text-slate-400 dark:text-slate-300 mt-1">با غیرفعال‌سازی این گزینه، رزرواسیون وبسایت به حالت «موقت» درآمده و نوبت‌ها فقط توسط منشی ثبت می‌شوند</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setAllowPublicBooking(!allowPublicBooking)}
              className={`w-12 h-6.5 rounded-full p-0.5 transition-colors cursor-pointer relative shrink-0 ${allowPublicBooking ? 'bg-emerald-500' : 'bg-slate-350 dark:bg-slate-800'}`}
            >
              <span className={`w-5.5 h-5.5 rounded-full bg-white block transition-transform shadow-xs ${allowPublicBooking ? '-translate-x-[22px]' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="flex gap-2 items-center justify-between pt-4 border-t border-slate-150 dark:border-slate-800">
            <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-brand-500" />
              آخرین بک‌آپ موفق سیستم: امروز درگاه بهسا متصل و همگام است
            </span>

            <button
              type="submit"
              className="bg-[#64CCC5] hover:bg-[#51BDB6] text-[#0F2C59] font-extrabold text-xs px-6 py-2.5 rounded-xl cursor-pointer flex items-center gap-1.5 transition-all shadow-xs"
            >
              {isSaved ? (
                <>
                  <Check className="w-4 h-4 text-emerald-850" />
                  <span>تنظیمات با موفقیت ذخیره گردید</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  <span>ذخیره نهایی پیکربندی کلینیک بهسا</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* SECTION 2: HOLIDAY DATABASE & CALENDAR MANAGEMENT */}
      <div className="bg-white dark:bg-[#133F7D]/20 border border-[#E5E4DE] dark:border-[#1B4072] rounded-3xl p-6 shadow-sm animate-in fade-in duration-150 font-sans">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-5 mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
              <Calendar className="w-5 h-5 text-brand-500" />
              مدیریت تقویم کاری و تعطیلات درگاه دنتال‌کور (Offline-First Database)
            </h2>
            <p className="text-xs text-slate-400 dark:text-slate-300 mt-1">
              تنظیم تقویم تعطیلات کشوری و تعطیلات اختصاصی داخلی کلینیک (بازسازی، مرخصی گروهی، جشنواره‌ها) جهت پیشگیری هوشمند از تداخل نوبتی نهایی
            </p>
          </div>

          <button
            onClick={handleResetHolidays}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-300 text-[11px] font-bold cursor-pointer transition-colors"
            title="بازنشانی به تقویم رسمی اولیه کشور"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>بازنشانی به تقویم پایه کشور (۱۰ سال آینده)</span>
          </button>
        </div>

        {/* Setup layout columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Form and info panel (Span 5) */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-[#FAF9F6] dark:bg-slate-900/60 border border-[#E5E4DE] dark:border-slate-850 p-5 rounded-2xl">
              <h3 className="text-xs font-extrabold text-slate-800 dark:text-white flex items-center gap-1.5 mb-3">
                <Plus className="w-4 h-4 text-[#64CCC5]" />
                ثبت رویداد و تعطیلی جدید در تقویم درمانگاه بهسا
              </h3>
              
              <form onSubmit={handleAddHoliday} className="space-y-4">
                {/* Custom Date Input Group */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">تاریخ مصوب رویداد:</label>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <select 
                        value={addYear} 
                        onChange={e => setAddYear(e.target.value)}
                        className="w-full text-xs h-9 px-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none font-mono"
                      >
                        {['1400', '1401', '1402', '1403', '1404', '1405', '1406', '1407', '1408', '1409', '1410', '1411', '1412', '1413', '1414', '1415'].map(y => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <select 
                        value={addMonth} 
                        onChange={e => setAddMonth(e.target.value)}
                        className="w-full text-xs h-9 px-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none font-mono"
                      >
                        {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map(m => (
                          <option key={m} value={m}>{m} ({m === '01' ? 'فروردین' : m === '02' ? 'اردیبهشت' : m === '03' ? 'خرداد' : m === '04' ? 'تیر' : m === '05' ? 'مرداد' : m === '06' ? 'شهریور' : m === '07' ? 'مهر' : m === '08' ? 'آبان' : m === '09' ? 'آذر' : m === '10' ? 'دی' : m === '11' ? 'بهمن' : 'اسفند'})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <select 
                        value={addDay} 
                        onChange={e => setAddDay(e.target.value)}
                        className="w-full text-xs h-9 px-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none font-mono"
                      >
                        {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0')).map(d => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">مناسبت و شرح تعطیلی:</label>
                  <input
                    type="text"
                    required
                    value={addOccasion}
                    onChange={e => setAddOccasion(e.target.value)}
                    placeholder="مثال: تعطیلی بازسازی واحد استریل کلینیک"
                    className="w-full text-xs h-9 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-400 block mb-1">دسته مناسبت رویداد:</label>
                  <select
                    value={addType}
                    onChange={e => setAddType(e.target.value as any)}
                    className="w-full text-xs h-9 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none"
                  >
                    <option value="CLINIC">تعطیلی داخلی کلینیک بهسا ⚠️</option>
                    <option value="OFFICIAL">تعطیل رسمی و ملی کشور 🇮🇷</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full h-10 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  ثبت و اعمال تعطیلی در سرور تقویم
                </button>
              </form>
            </div>

            {/* Warning Info Box */}
            <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 rounded-2xl p-4 flex gap-3 text-slate-700 dark:text-slate-300">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-amber-800 dark:text-amber-400">توجه به تداخل نوبتی بیماران:</h4>
                <p className="text-[10px] leading-relaxed mt-1">
                  پس از ثبت یک تعطیلی جدید، آن روز در سراسر تقویم بهسا لاک و غیرقابل اخذ نوبت خواهد گردید. لطفا در صورتی که بیماری از قبل در این تاریخ ثبت جراحی داشته باشد، هماهنگی‌های لازم جهت تغییر تاریخ را انجام دهید.
                </p>
              </div>
            </div>
          </div>

          {/* Table index (Span 7) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50 dark:bg-slate-905 p-3 rounded-2xl border border-slate-200/50 dark:border-[#1B4072]/40">
              {/* Year filters */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: 'ALL', label: 'همه تعطیلات' },
                  { key: '1400', label: '۱۴۰۰' },
                  { key: '1401', label: '۱۴۰۱' },
                  { key: '1402', label: '۱۴۰۲' },
                  { key: '1403', label: '۱۴۰۳' },
                  { key: '1404', label: '۱۴۰۴' },
                  { key: '1405', label: '۱۴۰۵ 📅' },
                  { key: '1406', label: '۱۴۰۶' },
                  { key: 'CLINIC', label: 'تعطیلات داخلی بهسا ⚠️' },
                ].map(tab => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setYearFilter(tab.key)}
                    className={`px-3 py-1 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer border
                      ${yearFilter === tab.key 
                        ? 'bg-[#133F7D] dark:bg-brand-600 border-[#133F7D] dark:border-brand-500 text-white' 
                        : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-850 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
                      }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Search input inside list */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
                <input
                  type="text"
                  placeholder="جستجوی مناسبت..."
                  value={holidaySearch}
                  onChange={e => setHolidaySearch(e.target.value)}
                  className="w-full sm:w-44 text-xs h-8 pr-8 pl-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none text-slate-800 dark:text-white"
                />
              </div>
            </div>

            {/* List container */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden max-h-[380px] overflow-y-auto">
              <table className="w-full text-right border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/70 text-slate-500 dark:text-slate-350 font-extrabold border-b border-slate-200 dark:border-slate-800">
                    <th className="p-2.5">تاریخ یا رویداد</th>
                    <th className="p-2.5">عنوان مناسبت</th>
                    <th className="p-2.5">دسته</th>
                    <th className="p-2.5 text-center">عملیات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {filteredHolidays.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="text-center py-10 font-bold text-slate-400 font-sans">
                        هیچ رویداد یا روز تعطیلی مطابق با این فیلتر یافت نشد.
                      </td>
                    </tr>
                  ) : (
                    filteredHolidays.map(hol => {
                      const isClinic = hol.type === 'CLINIC';
                      return (
                        <tr key={hol.id} className="hover:bg-[#FAF9F6]/40 dark:hover:bg-slate-900/20 transition-colors">
                          <td className="p-2.5 font-mono font-bold text-slate-800 dark:text-slate-150">{hol.date}</td>
                          <td className="p-2.5 font-sans font-bold text-slate-700 dark:text-slate-200">{hol.occasion}</td>
                          <td className="p-2.5">
                            {isClinic ? (
                              <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-100/50">
                                تعطیلی داخلی کلینیک
                              </span>
                            ) : (
                              <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-455 border border-indigo-100/50">
                                تعطیل رسمی کشور
                              </span>
                            )}
                          </td>
                          <td className="p-2.5 text-center">
                            <button
                              onClick={() => handleDeleteHoliday(hol.id, hol.date, hol.occasion)}
                              className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-455 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                              title="حذف تعطیلی و بازگشایی نوبت‌دهی"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="text-[10px] text-slate-400 flex items-center gap-1 px-1 justify-between">
              <span>تعداد کل ایام تعطیلی ثبت شده: {holidays.length} روز فعال</span>
              <span>تمام تعطیلات به صورت آفلاین ذخیره و در هسته دنتال‌کور پردازش می‌بینند.</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
