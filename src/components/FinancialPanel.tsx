import React, { useState } from 'react';
import { Layers, Plus, DollarSign, Wallet, FileText, CheckCircle2, TrendingUp, AlertCircle } from 'lucide-react';

interface Bill {
  id: string;
  patientName: string;
  doctorName: string;
  treatment: string;
  totalCost: number;
  paidAmount: number;
  date: string;
  status: 'PAID' | 'PARTIAL' | 'UNPAID';
}

const INITIAL_BILLS: Bill[] = [
  { id: 'bl-1', patientName: 'امیرحسین رضوی', doctorName: 'دکتر پارسا بهنیا', treatment: 'کاشت ایمپلنت چندواحدی', totalCost: 350000000, paidAmount: 200000000, date: '1405/03/01', status: 'PARTIAL' },
  { id: 'bl-2', patientName: 'سارا کریمی', doctorName: 'دکتر علیرضا تهرانچی', treatment: 'ارتودنسی نامرئی فک بالا', totalCost: 480000000, paidAmount: 480000000, date: '1405/02/25', status: 'PAID' },
  { id: 'bl-3', patientName: 'محمدرضا سهرابی', doctorName: 'دکتر مریم صفری', treatment: 'عصب‌کشی و ترمیم تخصصی کانال', totalCost: 75000000, paidAmount: 0, date: '1405/03/03', status: 'UNPAID' },
  { id: 'bl-4', patientName: 'رها کاظمی', doctorName: 'دکتر مهسا رضاییان', treatment: 'جرم‌گیری و برساژ عمیق لثه', totalCost: 18000000, paidAmount: 18000000, date: '1405/03/02', status: 'PAID' }
];

export const FinancialPanel: React.FC = () => {
  const [bills, setBills] = useState<Bill[]>(() => {
    const saved = localStorage.getItem('behsa_bills');
    return saved ? JSON.parse(saved) : INITIAL_BILLS;
  });

  const [showAddInvoice, setShowAddInvoice] = useState(false);
  const [pName, setPName] = useState('');
  const [docName, setDocName] = useState('دکتر پارسا بهنیا');
  const [treatment, setTreatment] = useState('');
  const [cost, setCost] = useState('');
  const [paid, setPaid] = useState('');

  const saveToStore = (newList: Bill[]) => {
    setBills(newList);
    localStorage.setItem('behsa_bills', JSON.stringify(newList));
  };

  const handleAddInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim() || !treatment.trim() || !cost) return;

    const parsedCost = parseInt(cost) || 0;
    const parsedPaid = parseInt(paid) || 0;
    let bStatus: Bill['status'] = 'UNPAID';
    if (parsedPaid >= parsedCost) bStatus = 'PAID';
    else if (parsedPaid > 0) bStatus = 'PARTIAL';

    const newBill: Bill = {
      id: `bl-${Date.now()}`,
      patientName: pName,
      doctorName: docName,
      treatment,
      totalCost: parsedCost,
      paidAmount: parsedPaid,
      date: '1405/03/04',
      status: bStatus
    };

    const updated = [newBill, ...bills];
    saveToStore(updated);

    setPName('');
    setTreatment('');
    setCost('');
    setPaid('');
    setShowAddInvoice(false);
  };

  const handleQuickPay = (id: string) => {
    const updated = bills.map(b => {
      if (b.id === id) {
        return { ...b, paidAmount: b.totalCost, status: 'PAID' as const };
      }
      return b;
    });
    saveToStore(updated);
  };

  const totalRevenue = bills.reduce((sum, b) => sum + b.totalCost, 0);
  const totalPaid = bills.reduce((sum, b) => sum + b.paidAmount, 0);
  const outstanding = totalRevenue - totalPaid;

  return (
    <div className="bg-white dark:bg-[#133F7D]/20 border border-[#E5E4DE] dark:border-[#1B4072] rounded-3xl p-6 shadow-sm animate-in fade-in duration-150">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5 mb-5">
        <div>
          <h2 className="text-base font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-brand-500" />
            سیستم حسابداری تعهدی و مالی کلینیک تخصصی بهسا (Dental Ledger 12)
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-300 mt-1">مانیتورینگ درآمدهای درمانی، مانده بیماران، تعهدات بیمه‌ای و سهم پزشکان معالج</p>
        </div>

        <button
          onClick={() => setShowAddInvoice(!showAddInvoice)}
          className="bg-brand-600 hover:bg-brand-700 text-white rounded-xl px-4 py-2 font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{showAddInvoice ? 'بستن فرم' : 'صدور سند مالی جدید'}</span>
        </button>
      </div>

      {/* Metric summary boxes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-2xl p-4.5 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-bold block">مجموع تعهد اولیه فاکتورها</span>
            <span className="text-sm font-extrabold text-slate-800 dark:text-white font-mono block mt-1">
              {totalRevenue.toLocaleString('fa-IR')} <span className="text-[10px] font-sans font-bold">ریال</span>
            </span>
          </div>
          <div className="w-10 h-10 bg-brand-500/10 text-brand-600 rounded-xl flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-2xl p-4.5 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-bold block">کل وجوه دریافتی (وصول شده)</span>
            <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 font-mono block mt-1">
              {totalPaid.toLocaleString('fa-IR')} <span className="text-[10px] font-sans font-bold">ریال</span>
            </span>
          </div>
          <div className="w-10 h-10 bg-emerald-500/10 text-emerald-600 rounded-xl flex items-center justify-center">
            <Wallet className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-2xl p-4.5 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-bold block">مانده تعهد سررسید نشده بیماران</span>
            <span className="text-sm font-extrabold text-rose-600 dark:text-rose-450 font-mono block mt-1">
              {outstanding.toLocaleString('fa-IR')} <span className="text-[10px] font-sans font-bold">ریال</span>
            </span>
          </div>
          <div className="w-10 h-10 bg-rose-500/10 text-rose-600 rounded-xl flex items-center justify-center">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </div>

      {showAddInvoice && (
        <form onSubmit={handleAddInvoice} className="bg-slate-50 dark:bg-slate-900/40 p-5 rounded-2xl border border-[#E5E4DE] dark:border-slate-800 mb-6 grid grid-cols-1 md:grid-cols-3 gap-4 animate-in slide-in-from-top-3" dir="rtl">
          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">نام بیمار:</label>
            <input
              type="text"
              required
              value={pName}
              onChange={e => setPName(e.target.value)}
              placeholder="مثال: شاهین فرهادی"
              className="w-full text-xs h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">پزشک معالج مربوطه:</label>
            <select
              value={docName}
              onChange={e => setDocName(e.target.value)}
              className="w-full text-xs h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
            >
              <option value="دکتر پارسا بهنیا">دکتر پارسا بهنیا</option>
              <option value="دکتر علیرضا تهرانچی">دکتر علیرضا تهرانچی</option>
              <option value="دکتر مهسا رضاییان">دکتر مهسا رضاییان</option>
              <option value="دکتر مریم صفری">دکتر مریم صفری</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">شرح خدمات درمانی:</label>
            <input
              type="text"
              required
              value={treatment}
              onChange={e => setTreatment(e.target.value)}
              placeholder="مثال: ترمیم و جرم گیری"
              className="w-full text-xs h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">هزینه کل تعرفه مصوب (ریال):</label>
            <input
              type="number"
              required
              value={cost}
              onChange={e => setCost(e.target.value)}
              placeholder="ریال"
              className="w-full text-xs h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none font-mono text-left"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block mb-1">مبلغ پرداختی نقدی یا کارتخوان (ریال):</label>
            <input
              type="number"
              required
              value={paid}
              onChange={e => setPaid(e.target.value)}
              placeholder="ریال"
              className="w-full text-xs h-10 px-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none font-mono text-left"
            />
          </div>

          <div className="md:col-span-3 flex justify-end gap-2 pt-2">
            <button
              type="submit"
              className="bg-[#64CCC5] hover:bg-[#51BDB6] text-[#0F2C59] font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer"
            >
              ثبت فاکتور درمان و سند حسابداری
            </button>
          </div>
        </form>
      )}

      {/* Invoices List Table */}
      <h3 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 mb-3 block">ریزدفتر اسناد حسابداری اخیر کلینیک:</h3>
      <div className="border border-[#E5E4DE] dark:border-slate-800 rounded-2xl overflow-hidden">
        <table className="w-full text-right border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 font-bold border-b border-slate-150 dark:border-slate-800">
              <th className="p-3">نام بیمار</th>
              <th className="p-3">پزشک معالج</th>
              <th className="p-3">شرح خدمت</th>
              <th className="p-3 text-left">هزینه تعرفه (ریال)</th>
              <th className="p-3 text-left">دریافتی (ریال)</th>
              <th className="p-3">وضعیت تسویه</th>
              <th className="p-3 text-center">عملیات مالی</th>
            </tr>
          </thead>
          <tbody>
            {bills.map(b => {
              const getBadge = () => {
                if (b.status === 'PAID') return 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 text-emerald-700 dark:text-emerald-450';
                if (b.status === 'PARTIAL') return 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 text-amber-700 dark:text-amber-450';
                return 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 text-rose-700 dark:text-rose-450';
              };

              const getStatusText = () => {
                if (b.status === 'PAID') return 'تسویه کامل';
                if (b.status === 'PARTIAL') return 'بدهکار تعهدی';
                return 'اقساط پرداخت نشده';
              };

              return (
                <tr key={b.id} className="border-b border-slate-100 dark:border-slate-800 last:border-x-0 hover:bg-[#FAF9F6]/50 dark:hover:bg-slate-900/30 transition-colors">
                  <td className="p-3 font-bold text-slate-800 dark:text-white">{b.patientName}</td>
                  <td className="p-3 text-slate-500 dark:text-slate-300">{b.doctorName}</td>
                  <td className="p-3 text-slate-600 dark:text-slate-400 font-medium">{b.treatment}</td>
                  <td className="p-3 text-left font-mono font-bold text-slate-700 dark:text-slate-200">{b.totalCost.toLocaleString('fa-IR')}</td>
                  <td className="p-3 text-left font-mono text-emerald-600 dark:text-emerald-400 font-bold">{b.paidAmount.toLocaleString('fa-IR')}</td>
                  <td className="p-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${getBadge()}`}>
                      {getStatusText()}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    {b.status !== 'PAID' ? (
                      <button
                        onClick={() => handleQuickPay(b.id)}
                        className="text-[10px] font-bold text-brand-700 hover:text-white bg-brand-50 border border-brand-100 hover:bg-brand-600 px-2 py-0.5 rounded-lg cursor-pointer transition-colors"
                      >
                        تسویه فوری کارتخوان
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-medium">سند مختومه</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
