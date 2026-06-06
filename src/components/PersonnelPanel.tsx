import React, { useState } from 'react';
import { Users2, Plus, Phone, Clock, Eye, Trash2, CheckSquare } from 'lucide-react';

interface Staff {
  id: string;
  name: string;
  role: string;
  phone: string;
  shift: string;
  status: 'PRESENT' | 'ABSENT' | 'OFF_DUTY';
  rating: string;
}

const INITIAL_STAFF: Staff[] = [
  { id: 'st-1', name: 'مینا طاهری دزفولی', role: 'دستیار ارشد جراحی', phone: '۰۹۱۲۹۹۹۸۸۷۷', shift: 'صبح و عصر', status: 'PRESENT', rating: '۴.۹' },
  { id: 'st-2', name: 'زهرا مرادی نایینی', role: 'بهداشت‌کار کلینیک', phone: '۰۹۳۹۲۲۲۳۳۴۴', shift: 'کشیک صبح', status: 'PRESENT', rating: '۴.۷' },
  { id: 'st-3', name: 'سمیه بهرامی سمنانی', role: 'مسئول رزرواسیون و منشی', phone: '۰۹۱۲۳۴۵۶۷۸۹', shift: 'تمام‌وقت', status: 'PRESENT', rating: '۵.۰' },
  { id: 'st-4', name: 'علیرضا راد تهرانی', role: 'کمک‌تکنسین ایمپلنت', phone: '۰۹۱۸۴۴۴۵۵۶۶', shift: 'کشیک عصر', status: 'OFF_DUTY', rating: '۴.۶' },
  { id: 'st-5', name: 'حمیدرضا صالحی گیلانی', role: 'مدیر مالی و ترخیص', phone: '۰۹۳۵۱۱۲۲۳۳۴', shift: 'پاره‌وقت صبح', status: 'ABSENT', rating: '۴.۸' }
];

export const PersonnelPanel: React.FC = () => {
  const [staffList, setStaffList] = useState<Staff[]>(() => {
    const saved = localStorage.getItem('behsa_staff');
    return saved ? JSON.parse(saved) : INITIAL_STAFF;
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('دستیار پزشک');
  const [phone, setPhone] = useState('');
  const [shift, setShift] = useState('صبح و عصر');
  const [status, setStatus] = useState<'PRESENT' | 'ABSENT' | 'OFF_DUTY'>('PRESENT');

  const saveToStore = (newList: Staff[]) => {
    setStaffList(newList);
    localStorage.setItem('behsa_staff', JSON.stringify(newList));
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newStaff: Staff = {
      id: `st-${Date.now()}`,
      name,
      role,
      phone: phone || '۰۹۱۲۰۰۰۰۰۰۰',
      shift,
      status,
      rating: '۵.۰'
    };

    const updated = [newStaff, ...staffList];
    saveToStore(updated);

    setName('');
    setPhone('');
    setShowAddForm(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('آیا از حذف پرونده این پرسنل اطمینان دارید؟')) {
      const updated = staffList.filter(s => s.id !== id);
      saveToStore(updated);
    }
  };

  const togglePresence = (id: string) => {
    const updated = staffList.map(s => {
      if (s.id === id) {
        let nextSt: Staff['status'] = 'PRESENT';
        if (s.status === 'PRESENT') nextSt = 'OFF_DUTY';
        else if (s.status === 'OFF_DUTY') nextSt = 'ABSENT';
        return { ...s, status: nextSt };
      }
      return s;
    });
    saveToStore(updated);
  };

  return (
    <div className="bg-white dark:bg-[#133F7D]/20 border border-[#E5E4DE] dark:border-[#1B4072] rounded-3xl p-6 shadow-sm animate-in fade-in duration-150">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5 mb-5">
        <div>
          <h2 className="text-base font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
            <Users2 className="w-5 h-5 text-brand-500" />
            داشبورد مدیریت و پایش پرسنل کلینیک بهسا
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-300 mt-1">مدیریت شیفت‌ها، وضعیت حضور و غیاب دستیاران و امور پشتیبانی</p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl px-4 py-2 font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{showAddForm ? 'بستن فرم' : 'افزودن پرسنل جدید'}</span>
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddStaff} className="bg-slate-50 dark:bg-slate-900/40 p-5 rounded-2xl border border-[#E5E4DE] dark:border-slate-800 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4 animate-in slide-in-from-top-3">
          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">نام کامل پرسنل:</label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="مثال: مریم احمدی سهروردی"
              className="w-full text-xs h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">نقش و سمت سازمانی:</label>
            <select
              value={role}
              onChange={e => setRole(e.target.value)}
              className="w-full text-xs h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
            >
              <option value="دستیار ارشد جراحی">دستیار ارشد جراحی</option>
              <option value="بهداشت‌کار دهان و دندان">بهداشت‌کار دهان و دندان</option>
              <option value="منشی و پذیرش درمانگاه">منشی و پذیرش درمانگاه</option>
              <option value="تکنسین رادیولوژی دندان">تکنسین رادیولوژی دندان</option>
              <option value="امور مالی و پذیرش ارشد">امور مالی و پذیرش ارشد</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">شماره تماس مستقیم:</label>
            <input
              type="text"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="۰۹۱۲۰۰۰۰۰۰۰"
              className="w-full text-xs h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none text-left font-mono"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">شیفت کاری مصوب:</label>
            <input
              type="text"
              required
              value={shift}
              onChange={e => setShift(e.target.value)}
              placeholder="مثال: تمام‌وقت صبح"
              className="w-full text-xs h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">وضعیت شروع بکار امروز:</label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value as any)}
              className="w-full text-xs h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
            >
              <option value="PRESENT">حاضر و مشغول بکار</option>
              <option value="OFF_DUTY">آفلاین / مرخصی ساعتی</option>
              <option value="ABSENT">غیبت غیرموجه / بیمار</option>
            </select>
          </div>

          <div className="md:col-span-3 flex justify-end gap-2 pt-2">
            <button
              type="submit"
              className="bg-[#64CCC5] hover:bg-[#51BDB6] text-[#0F2C59] font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer"
            >
              ثبت پرونده و کارت ساعت پرسنل
            </button>
          </div>
        </form>
      )}

      {/* Grid of Personnel Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {staffList.map(s => {
          const getStatusStyles = (st: Staff['status']) => {
            switch (st) {
              case 'PRESENT': return { bg: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-100', text: 'حاضر در شیفت' };
              case 'OFF_DUTY': return { bg: 'bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-150', text: 'پایان شیفت' };
              case 'ABSENT': return { bg: 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 border-rose-100', text: 'غیبت / مرخصی' };
            }
          };

          const styles = getStatusStyles(s.status);

          return (
            <div 
              key={s.id} 
              className="bg-[#FAF9F6] dark:bg-slate-900 border border-[#E5E4DE] dark:border-slate-800 rounded-2xl p-4 flex flex-col justify-between hover:shadow-xs transition-shadow relative"
            >
              <div className="absolute top-4 left-4 flex gap-1">
                <button
                  onClick={() => togglePresence(s.id)}
                  className="p-1.5 bg-white dark:bg-slate-850 hover:bg-slate-100 rounded-lg text-slate-500 border border-slate-200 dark:border-slate-800 cursor-pointer"
                  title="تغییر وضعیت حضور"
                >
                  <Clock className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(s.id)}
                  className="p-1.5 bg-white dark:bg-slate-850 hover:bg-rose-50 rounded-lg text-rose-500 border border-slate-200 dark:border-slate-800 cursor-pointer"
                  title="حذف"
                >
                  <Trash2 className="w-3.5 h-3.5-5" />
                </button>
              </div>

              <div>
                <span className="text-[10px] font-mono text-slate-400 block mb-1">پرونده استخدامی #{s.id.substring(3)}</span>
                <h3 className="font-extrabold text-slate-800 dark:text-white text-sm">{s.name}</h3>
                <span className="text-xs text-brand-600 dark:text-brand-400 font-bold block mt-1">{s.role}</span>
                
                <div className="mt-4 space-y-2 border-t border-dotted border-slate-200 dark:border-slate-800 pt-3 text-[11px] text-slate-500 dark:text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-mono">{s.phone}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckSquare className="w-3.5 h-3.5 text-slate-400" />
                    <span>شیفت مصوب: {s.shift}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${styles.bg}`}>
                  {styles.text}
                </span>
                
                <div className="flex items-center gap-1">
                  <span className="text-amber-500 text-xs">⭐</span>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200 font-mono">{s.rating}</span>
                  <span className="text-[9px] text-slate-400">امکان پایش</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
