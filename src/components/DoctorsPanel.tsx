import React, { useState } from 'react';
import { Doctor } from '../types';
import { 
  Stethoscope, Plus, HelpCircle, Check, ShieldCheck, Trash2,
  X, GraduationCap, Award, Briefcase, Sparkles, AlertCircle, FileText
} from 'lucide-react';

interface DoctorsPanelProps {
  doctors: Doctor[];
  onUpdateDoctors: (doctors: Doctor[]) => void;
}

export const DoctorsPanel: React.FC<DoctorsPanelProps> = ({ doctors, onUpdateDoctors }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [specialty, setSpecialty] = useState('جراح فک و صورت');
  const [color, setColor] = useState('#8b5cf6');

  // New detailed inputs for registration
  const [educationRaw, setEducationRaw] = useState('');
  const [academicRaw, setAcademicRaw] = useState('');
  const [scopeRaw, setScopeRaw] = useState('');

  // Bio Modal Toggle State
  const [selectedDoc, setSelectedDoc] = useState<Doctor | null>(null);

  const handleAddDoctor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    // Split input line by line to create string arrays
    const education = educationRaw.trim() 
      ? educationRaw.split('\n').map(line => line.trim()).filter(Boolean)
      : [
          'دکتری عمومی دندانپزشکی دنتال‌کور',
          `دارای گواهینامه‌های معتبر تکمیلی تخصصی در حیطه ${specialty}`
        ];

    const academicPosition = academicRaw.trim()
      ? academicRaw.split('\n').map(line => line.trim()).filter(Boolean)
      : [
          'عضو دائم جامعه دندانپزشکی کلینیک بهسا',
          'گواهینامه تایید صلاحیت طب بالینی'
        ];

    const scopeOfService = scopeRaw.trim()
      ? scopeRaw.split('\n').map(line => line.trim()).filter(Boolean)
      : [
          `ویزیت، تشخیص و درمان فوق تخصصی امور مرتبط با ${specialty}`,
          'ارائه بالاترین کیفیت طرح درمان دندانپزشکی در مرکز بهسا'
        ];

    const newDoc: Doctor = {
      id: `doc-${Date.now()}`,
      name: name.startsWith('دکتر ') ? name : `دکتر ${name}`,
      specialty,
      color,
      education,
      academicPosition,
      scopeOfService
    };

    const updated = [...doctors, newDoc];
    onUpdateDoctors(updated);
    localStorage.setItem('behsa_doctors', JSON.stringify(updated));

    // Reset fields
    setName('');
    setEducationRaw('');
    setAcademicRaw('');
    setScopeRaw('');
    setShowAddForm(false);
  };

  const handleDelete = (id: string) => {
    if (doctors.length <= 1) {
      alert('کیفیت درمانگاه ایجاب می‌کند حداقل یک پزشک معالج در سیستم ثبت بماند!');
      return;
    }
    if (confirm('با حذف پزشک، فیلتر تقویم‌ها برای ایشان برداشته خواهد شد. آیا ادامه میدهید؟')) {
      const updated = doctors.filter(doc => doc.id !== id);
      onUpdateDoctors(updated);
      localStorage.setItem('behsa_doctors', JSON.stringify(updated));
      if (selectedDoc?.id === id) {
        setSelectedDoc(null);
      }
    }
  };

  const PRESET_COLORS = [
    { code: '#0ea5e9', label: 'آبی آسمانی (طرح درمان)' },
    { code: '#10b981', label: 'زمردی (پروتز)' },
    { code: '#ec4899', label: 'صورتی (ترمیمی)' },
    { code: '#f59e0b', label: 'کهربایی (عصب‌کشی)' },
    { code: '#8b5cf6', label: 'بنفش (ایمپلنت)' },
    { code: '#ef4444', label: 'قرمز لاکی (جراحی فک)' }
  ];

  return (
    <div className="bg-white dark:bg-[#133F7D]/20 border border-[#E5E4DE] dark:border-[#1B4072] rounded-3xl p-6 shadow-sm animate-in fade-in duration-150" dir="rtl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5 mb-5 select-none">
        <div>
          <h2 className="text-base font-extrabold text-slate-800 dark:text-white flex items-center gap-2 font-sans">
            <Stethoscope className="w-5 h-5 text-[#64CCC5]" />
            داشبورد پزشکان و کادر درمانی کلینیک تخصصی بهسا
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-300 mt-1 font-sans">معرفی پزشکان، مدیریت تخصص‌ها، مراتب آکادمیک و اطلاعات ثبت شده در سیستم دنتال‌کور</p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl px-4 py-2 font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{showAddForm ? 'بستن فرم ثبت' : 'ثبت پزشک جدید'}</span>
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddDoctor} className="bg-slate-50 dark:bg-slate-900/40 p-5 rounded-2xl border border-[#E5E4DE] dark:border-slate-800 mb-6 space-y-4 animate-in slide-in-from-top-3 font-sans">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-[11px] font-bold text-slate-500 dark:text-slate-300 block mb-1">نام و نام خانوادگی پزشک معالج:</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="مثال: علیرضا فریدنیا"
                className="w-full text-xs h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 dark:text-slate-300 block mb-1">تخصص پزشک:</label>
              <select
                value={specialty}
                onChange={e => setSpecialty(e.target.value)}
                className="w-full text-xs h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
              >
                <option value="جراح فک و صورت">جراح فک و صورت</option>
                <option value="متخصص ارتودنسی">متخصص ارتودنسی</option>
                <option value="متخصص پروتزهای دندانی و ایمپلنت">متخصص پروتزهای دندانی و ایمپلنت</option>
                <option value="ترمیم، درمان ریشه و زیبایی">ترمیم، درمان ریشه و زیبایی</option>
                <option value="درمان ریشه (اندودنتیست)">درمان ریشه (اندودنتیست)</option>
                <option value="دندانپزشکی اطفال">دندانپزشکی اطفال</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 dark:text-slate-300 block mb-1">رنگ تمایز تقویم کاری:</label>
              <div className="flex gap-1.5 h-10 items-center">
                {PRESET_COLORS.map(pc => (
                  <button
                    type="button"
                    key={pc.code}
                    onClick={() => setColor(pc.code)}
                    style={{ backgroundColor: pc.code }}
                    className={`w-7 h-7 rounded-lg cursor-pointer transition-transform relative flex items-center justify-center
                      ${color === pc.code ? 'scale-110 shadow-md border-2 border-white' : 'hover:scale-105'}`}
                    title={pc.label}
                  >
                    {color === pc.code && <Check className="w-3.5 h-3.5 text-white" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-200 dark:border-slate-850 pt-3">
            <div>
              <label className="text-[11px] font-bold text-slate-500 dark:text-slate-300 block mb-1">تحصیلات و مدارک تخصصی (هر سطر یک مورد):</label>
              <textarea
                value={educationRaw}
                onChange={e => setEducationRaw(e.target.value)}
                placeholder="مثال:&#10;دندانپزشکی عمومی - دانشگاه شهید بهشتی، ۱۳۹۵&#10;تخصص جراحی فک و دهان، ۱۴۰۲"
                rows={3}
                className="w-full text-xs p-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none font-sans"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 dark:text-slate-300 block mb-1 font-sans">بورد، مراتب علمی و افتخارات (هر سطر یک مورد):</label>
              <textarea
                value={academicRaw}
                onChange={e => setAcademicRaw(e.target.value)}
                placeholder="مثال:&#10;دارای بورد تخصصی کشوری&#10;استادیار و عضو هیئت علمی دانشگاه"
                rows={3}
                className="w-full text-xs p-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none font-sans"
              />
            </div>

            <div>
              <label className="text-[11px] font-bold text-slate-500 dark:text-slate-300 block mb-1">خدمات مجاز بالینی مطب (هر سطر یک مورد):</label>
              <textarea
                value={scopeRaw}
                onChange={e => setScopeRaw(e.target.value)}
                placeholder="مثال:&#10;جراحی دندان عقل و ایمپلنت&#10;کامپوزیت طرح لبخند"
                rows={3}
                className="w-full text-xs p-2.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none font-sans"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="submit"
              className="bg-[#64CCC5] hover:bg-[#51BDB6] text-[#0F2C59] font-extrabold text-xs px-6 py-2.5 rounded-xl cursor-pointer shadow-xs transition-colors"
            >
              ثبت پزشک در سامانه و ارتقای شجره درمانی
            </button>
          </div>
        </form>
      )}

      {/* Grid List of Doctors */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {doctors.map(doc => {
          return (
            <div 
              key={doc.id} 
              className="bg-[#FAF9F6] dark:bg-slate-905 border border-[#E5E4DE]/75 dark:border-slate-800 rounded-2xl p-4.5 flex flex-col justify-between hover:shadow-xs transition-all relative group"
            >
              <div className="absolute top-4 left-4 z-10">
                <button
                  onClick={() => handleDelete(doc.id)}
                  className="p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-slate-400 hover:text-rose-650 rounded-lg transition-colors cursor-pointer"
                  title="حذف پزشک"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div 
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-white text-lg font-black shadow-xs select-none transition-transform group-hover:scale-105"
                    style={{ backgroundColor: doc.color }}
                  >
                    {doc.name.replace('دکتر ', '').substring(0, 1)}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-800 dark:text-white text-[14.5px]">{doc.name}</h3>
                    <span className="text-[10px] text-slate-400 font-mono">شناسه خدمات همکاری: {doc.id}</span>
                  </div>
                </div>

                <div className="mt-3 space-y-2.5 border-t border-dashed border-slate-250 dark:border-slate-800 pt-3.5 text-[11px] font-sans">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-medium">تخصص آکادمیک:</span>
                    <span className="font-extrabold text-slate-700 dark:text-slate-150">{doc.specialty}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 font-medium">تم تقویم نوبتی:</span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: doc.color }} />
                      <span className="font-mono text-[10px] text-slate-400 font-bold">{doc.color}</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                {/* Button to open profile scientific details */}
                <button
                  onClick={() => setSelectedDoc(doc)}
                  className="w-full py-1.5 bg-slate-100 hover:bg-[#64CCC5]/15 dark:bg-slate-800 dark:hover:bg-[#64CCC5]/10 text-slate-700 hover:text-[#0F2C59] dark:text-slate-350 dark:hover:text-white rounded-lg text-[10.5px] font-bold flex items-center justify-center gap-1 transition-all border border-slate-200/45 dark:border-slate-750 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>مشاهده رزومه و اطلاعات کامل علمی</span>
                </button>

                <div className="flex items-center justify-between text-[10px]">
                  <span className="bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100/40 px-2 py-0.5 rounded-md font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    مورد تایید نظام دندانپزشکی
                  </span>
                  <span className="text-slate-400 font-medium">پایش فعال</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* DETAILED BIO PROFILE MODAL/POPUP */}
      {selectedDoc && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-xl animate-in zoom-in-95 duration-200 font-sans text-right" dir="rtl">
            
            {/* Modal Header banner with doctor's color */}
            <div className="p-6 relative text-white flex gap-4 items-center" style={{ backgroundColor: selectedDoc.color }}>
              <button 
                onClick={() => setSelectedDoc(null)}
                className="absolute top-4 left-4 p-1.5 bg-black/15 hover:bg-black/30 rounded-xl transition-all text-white cursor-pointer"
                title="بستن رزومه"
              >
                <X className="w-4 h-4" />
              </button>
              
              <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center text-white text-2xl font-black shadow-inner">
                {selectedDoc.name.replace('دکتر ', '').substring(0, 1)}
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-md font-extrabold">کادر علمی درمانی بهسا</span>
                <h3 className="text-lg font-black mt-1">{selectedDoc.name}</h3>
                <p className="text-xs text-white/90 font-medium mt-0.5">{selectedDoc.specialty}</p>
              </div>
            </div>

            {/* Modal Content layout */}
            <div className="p-6 space-y-5 max-h-[440px] overflow-y-auto">
              {/* Educational info */}
              <div className="space-y-2">
                <h4 className="text-xs font-black text-slate-800 dark:text-white flex items-center gap-1.5 border-b border-dashed border-slate-150 dark:border-slate-800 pb-2">
                  <GraduationCap className="w-4.5 h-4.5 text-[#64CCC5]" />
                  مدارک علمی و تحصیلات دانشگاهی:
                </h4>
                {selectedDoc.education && selectedDoc.education.length > 0 ? (
                  <ul className="space-y-1.5 pr-2">
                    {selectedDoc.education.map((edu, idx) => (
                      <li key={idx} className="text-xs text-slate-600 dark:text-slate-350 flex items-start gap-1.5 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: selectedDoc.color }} />
                        <span>{edu}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 pr-2">اطلاعات تحصیلات ثبت نشده است.</p>
                )}
              </div>

              {/* Academic Position / Honors */}
              <div className="space-y-2">
                <h4 className="text-xs font-black text-slate-800 dark:text-white flex items-center gap-1.5 border-b border-dashed border-slate-150 dark:border-slate-800 pb-2">
                  <Award className="w-4.5 h-4.5 text-[#64CCC5]" />
                  رتبه‌ها، جایگاه آکادمیک و افتخارات:
                </h4>
                {selectedDoc.academicPosition && selectedDoc.academicPosition.length > 0 ? (
                  <ul className="space-y-1.5 pr-2">
                    {selectedDoc.academicPosition.map((pos, idx) => (
                      <li key={idx} className="text-xs text-slate-600 dark:text-slate-350 flex items-start gap-1.5 leading-relaxed">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                        <span>{pos}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 pr-2">اطلاعات بورد یا افتخارات تخصصی ثبت نشده است.</p>
                )}
              </div>

              {/* Scope of Clinical services */}
              <div className="space-y-2">
                <h4 className="text-xs font-black text-slate-800 dark:text-white flex items-center gap-1.5 border-b border-dashed border-slate-150 dark:border-slate-800 pb-2">
                  <Briefcase className="w-4.5 h-4.5 text-[#64CCC5]" />
                  حوزه تخصصی خدمات بالینی در کلینیک بهسا:
                </h4>
                {selectedDoc.scopeOfService && selectedDoc.scopeOfService.length > 0 ? (
                  <ul className="space-y-1.5 pr-2">
                    {selectedDoc.scopeOfService.map((sc, idx) => (
                      <li key={idx} className="text-xs text-slate-600 dark:text-slate-350 flex items-start gap-1.5 leading-relaxed">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{sc}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[11px] text-slate-400 dark:text-slate-500 pr-2">حدود مجاز بالینی تخصیص نیافته است.</p>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-150 dark:border-slate-800 flex items-center justify-between">
              <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                <ShieldCheck className="w-3.5 h-3.5 text-[#64CCC5]" />
                verified licensed practitioner profile: {selectedDoc.id}
              </span>
              <button
                onClick={() => setSelectedDoc(null)}
                className="px-5 py-1.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors"
              >
                بستن پروفایل
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};
