import React, { useState } from 'react';
import { Shield, Plus, AlertTriangle, CheckCircle2, RotateCw, Trash2, Calendar } from 'lucide-react';

interface Equipment {
  id: string;
  name: string;
  category: string;
  location: string;
  status: 'ACTIVE' | 'MAINTENANCE' | 'OUT_OF_ORDER';
  lastService: string;
  nextService: string;
  serialNumber: string;
}

const INITIAL_EQUIPMENT: Equipment[] = [
  { id: 'eq-1', name: 'یونیت دندانپزشکی دنتوس مدل Extra', category: 'یونیت و صندلی', location: 'اتاق درمان ۱', status: 'ACTIVE', lastService: '۱۴۰۵/۰۲/۱۰', nextService: '۱۴۰۵/۰۸/۱۰', serialNumber: 'DS-2026-X1' },
  { id: 'eq-2', name: 'اتوکلاو کلاس B فرادنت ۲۴ لیتری', category: 'استرلیزاسیون', location: 'بخش استریل مرکزی', status: 'ACTIVE', lastService: '۱۴۰۵/۰۳/۰۱', nextService: '۱۴۰۵/۰۴/۰۱', serialNumber: 'AC-992-FD' },
  { id: 'eq-3', name: 'دستگاه رادیوگرافی پرتابل Runyes', category: 'تصویربرداری', location: 'اتاق تصویربرداری', status: 'MAINTENANCE', lastService: '۱۴۰۴/۱۲/۲۰', nextService: '۱۴۰۵/۰۳/۲۰', serialNumber: 'RX-773-PY' },
  { id: 'eq-4', name: 'اپکس فایندر Woodpecker V', category: 'تجهیزات اندو', location: 'اتاق درمان ۲', status: 'ACTIVE', lastService: '۱۴۰۵/۰۱/۱۵', nextService: '۱۴۰۵/۰۷/۱۵', serialNumber: 'AP-554-WD' },
  { id: 'eq-5', name: 'موتور ایمپلنت ماریوتی ایتالیا', category: 'جراحی و کاشت', location: 'اتاق درمان ۱', status: 'OUT_OF_ORDER', lastService: '۱۴۰۴/۱۰/۰۵', nextService: '۱۴۰۵/۰۲/۰۵', serialNumber: 'MP-110-MR' }
];

export const EquipmentPanel: React.FC = () => {
  const [equipmentList, setEquipmentList] = useState<Equipment[]>(() => {
    const saved = localStorage.getItem('behsa_equipment');
    return saved ? JSON.parse(saved) : INITIAL_EQUIPMENT;
  });

  const [filter, setFilter] = useState<string>('ALL');
  
  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState('یونیت و صندلی');
  const [location, setLocation] = useState('اتاق درمان ۱');
  const [status, setStatus] = useState<'ACTIVE' | 'MAINTENANCE' | 'OUT_OF_ORDER'>('ACTIVE');
  const [lastService, setLastService] = useState('۱۴۰۵/۰۳/۰۱');
  const [nextService, setNextService] = useState('۱۴۰۵/۰۹/۰۱');
  const [serial, setSerial] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const saveToStore = (newList: Equipment[]) => {
    setEquipmentList(newList);
    localStorage.setItem('behsa_equipment', JSON.stringify(newList));
  };

  const handleAddEquipment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newEq: Equipment = {
      id: `eq-${Date.now()}`,
      name,
      category,
      location,
      status,
      lastService,
      nextService,
      serialNumber: serial || `SN-${Math.floor(1000 + Math.random() * 9000)}`
    };

    const updated = [newEq, ...equipmentList];
    saveToStore(updated);
    
    // Reset Form
    setName('');
    setSerial('');
    setShowAddForm(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('آیا از حذف این تجهیز کلینیک مطمئن هستید؟')) {
      const updated = equipmentList.filter(eq => eq.id !== id);
      saveToStore(updated);
    }
  };

  const toggleStatus = (id: string) => {
    const updated = equipmentList.map(eq => {
      if (eq.id === id) {
        let nextSt: Equipment['status'] = 'ACTIVE';
        if (eq.status === 'ACTIVE') nextSt = 'MAINTENANCE';
        else if (eq.status === 'MAINTENANCE') nextSt = 'OUT_OF_ORDER';
        return { ...eq, status: nextSt };
      }
      return eq;
    });
    saveToStore(updated);
  };

  const filteredList = equipmentList.filter(eq => {
    if (filter === 'ALL') return true;
    return eq.status === filter;
  });

  return (
    <div className="bg-white dark:bg-[#133F7D]/20 border border-[#E5E4DE] dark:border-[#1B4072] rounded-3xl p-6 shadow-sm animate-in fade-in duration-150">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5 mb-5">
        <div>
          <h2 className="text-base font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
            <Shield className="w-5 h-5 text-brand-500" />
            تجهیزات تخصصی و سلامت ابزارهای کلینیک بهسا
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-300 mt-1">پایش دوره‌ای، تاریخ کالیبراسیون و تست‌های بهداشتی استریل</p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl px-4 py-2 font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{showAddForm ? 'بستن فرم ثبت' : 'ثبت تجهیز جدید'}</span>
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddEquipment} className="bg-slate-50 dark:bg-slate-900/40 p-5 rounded-2xl border border-[#E5E4DE] dark:border-slate-800 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4 animate-in slide-in-from-top-3">
          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">نام دستگاه / تجهیز:</label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="مثال: لایت کیور دندانپزشکی"
              className="w-full text-xs h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">دسته‌بندی فنی:</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full text-xs h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
            >
              <option value="یونیت و صندلی">یونیت و صندلی</option>
              <option value="استرلیزاسیون">استرلیزاسیون</option>
              <option value="تصویربرداری">تصویربرداری</option>
              <option value="تجهیزات اندو">تجهیزات اندو</option>
              <option value="جراحی و کاشت">جراحی و کاشت</option>
              <option value="لیزر و ابزار بیهوشی">لیزر و ابزار بیهوشی</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">محل فیزیکی استقرار:</label>
            <input
              type="text"
              required
              value={location}
              onChange={e => setLocation(e.target.value)}
              className="w-full text-xs h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">آخرین سرویس فنی:</label>
            <input
              type="text"
              required
              value={lastService}
              onChange={e => setLastService(e.target.value)}
              className="w-full text-xs h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">موعد سرویس بعدی:</label>
            <input
              type="text"
              required
              value={nextService}
              onChange={e => setNextService(e.target.value)}
              className="w-full text-xs h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">شماره سریال انبار:</label>
            <input
              type="text"
              value={serial}
              onChange={e => setSerial(e.target.value)}
              placeholder="دلخواه"
              className="w-full text-xs h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
            />
          </div>

          <div className="md:col-span-3 flex justify-end gap-2 pt-2">
            <button
              type="submit"
              className="bg-[#64CCC5] hover:bg-[#51BDB6] text-[#0F2C59] font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer"
            >
              ذخیره و ثبت در دیتابیس تجهیزات
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-5">
        {[
          { key: 'ALL', label: 'همه ابزارها و یونیت‌ها' },
          { key: 'ACTIVE', label: 'بدون اشکال فنی (فعال)' },
          { key: 'MAINTENANCE', label: 'در حال کالیبراسیون و سرویس' },
          { key: 'OUT_OF_ORDER', label: 'خراب / نیازمند تعمیر فوری' }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border
              ${filter === tab.key 
                ? 'bg-brand-500 border-brand-600 text-white shadow-xs' 
                : 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="border border-[#E5E4DE] dark:border-slate-800 rounded-2xl overflow-hidden">
        <table className="w-full text-right border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 font-bold border-b border-slate-150 dark:border-slate-800">
              <th className="p-3.5">نام و مدل دستگاه</th>
              <th className="p-3.5">دسته‌بندی فنی</th>
              <th className="p-3.5">محل استقرار</th>
              <th className="p-3.5">وضعیت سلامت فیزیکی</th>
              <th className="p-3.5">آخرین مراجعه فنی</th>
              <th className="p-3.5 block sm:table-cell">شماره سریال</th>
              <th className="p-3.5 text-center">عملیات پایش</th>
            </tr>
          </thead>
          <tbody>
            {filteredList.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-10 text-center text-slate-400 font-medium">
                  هیچ تجهیزی با وضعیت انتخاب شده ثبت نگشته است.
                </td>
              </tr>
            ) : (
              filteredList.map(eq => {
                const getStatusColor = (st: Equipment['status']) => {
                  switch (st) {
                    case 'ACTIVE': return 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900';
                    case 'MAINTENANCE': return 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-900';
                    case 'OUT_OF_ORDER': return 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900';
                  }
                };

                const getStatusText = (st: Equipment['status']) => {
                  switch (st) {
                    case 'ACTIVE': return 'بدون ایراد فنی';
                    case 'MAINTENANCE': return 'در دست سرویس';
                    case 'OUT_OF_ORDER': return 'خراب - خارج از سرویس';
                  }
                };

                return (
                  <tr key={eq.id} className="border-b border-slate-100 dark:border-slate-800 last:border-0 hover:bg-[#FAF9F6]/50 dark:hover:bg-slate-900/30 transition-colors">
                    <td className="p-3.5 font-bold text-slate-800 dark:text-white">{eq.name}</td>
                    <td className="p-3.5 text-slate-500 dark:text-slate-300">{eq.category}</td>
                    <td className="p-3.5 font-medium">{eq.location}</td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${getStatusColor(eq.status)}`}>
                        {getStatusText(eq.status)}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-500 dark:text-slate-400">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-mono text-[10px] text-slate-600 dark:text-slate-200">سرویس: {eq.lastService}</span>
                        <span className="font-mono text-[9px] text-slate-400">موعد بعدی: {eq.nextService}</span>
                      </div>
                    </td>
                    <td className="p-3.5 font-mono text-[10px] text-slate-400 block sm:table-cell">{eq.serialNumber}</td>
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => toggleStatus(eq.id)}
                          className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md text-blue-600 dark:text-blue-400 cursor-pointer"
                          title="تغییر وضعیت سلامت"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(eq.id)}
                          className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-md text-rose-600 dark:text-rose-400 cursor-pointer"
                          title="حذف"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
