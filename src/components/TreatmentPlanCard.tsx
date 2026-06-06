/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { TreatmentPlan, Doctor } from '../types';
import { CreditCard, ShieldCheck, ClipboardCheck, Trash2, CheckCircle2 } from 'lucide-react';

interface TreatmentPlanCardProps {
  plan: TreatmentPlan;
  doctor?: Doctor;
  onStatusChange?: (planId: string, newStatus: TreatmentPlan['status']) => void;
  onDelete?: (planId: string) => void;
}

export const TreatmentPlanCard: React.FC<TreatmentPlanCardProps> = ({
  plan,
  doctor,
  onStatusChange,
  onDelete
}) => {
  // Helpers for Persian locale currency
  const formatCurrency = (value: number) => {
    // Tomans is custom for Iranian users (dividing Rial by 10 or displaying directly)
    const tomans = Math.round(value / 10);
    return `${tomans.toLocaleString('fa-IR')} تومان`;
  };

  const getStatusStyle = (status: TreatmentPlan['status']) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-teal-50 text-teal-700 border-teal-200';
      case 'COMPLETED':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default:
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  const getStatusLabel = (status: TreatmentPlan['status']) => {
    switch (status) {
      case 'ACTIVE': return 'در جریان';
      case 'COMPLETED': return 'تکمیل شده';
      default: return 'معلق';
    }
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-xs relative hover:shadow-md transition-all duration-300">
      <div className="flex items-center justify-between mb-4">
        <div>
          <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full border ${getStatusStyle(plan.status)}`}>
            {getStatusLabel(plan.status)}
          </span>
          <h4 className="font-bold text-slate-800 text-sm mt-2">{plan.title}</h4>
        </div>
        
        <div className="flex gap-1">
          {plan.status === 'ACTIVE' && onStatusChange && (
            <button
              onClick={() => onStatusChange(plan.id, 'COMPLETED')}
              className="p-1.5 tooltip bg-teal-50 rounded-lg hover:bg-teal-100 text-teal-600 cursor-pointer transition-colors"
              title="علامت‌گذاری به عنوان تکمیل شده"
            >
              <CheckCircle2 className="w-4 h-4" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(plan.id)}
              className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors"
              title="حذف طرح درمان"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Meta indicators */}
      <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 bg-slate-50 p-2.5 rounded-xl mb-4">
        <div>
          <span className="text-[10px] text-slate-400 block mb-0.5">پزشک مسئول طرح:</span>
          <span className="font-semibold text-slate-700">{doctor ? doctor.name : 'متخصص بهسا'}</span>
        </div>
        <div className="text-left">
          <span className="text-[10px] text-slate-400 block mb-0.5">تاریخ صدور:</span>
          <span className="font-mono text-slate-700">{plan.created_at}</span>
        </div>
      </div>

      {/* Teeth under treatment */}
      <div className="mb-4">
        <span className="text-[10px] text-slate-400 block mb-1.5 font-medium">دندان‌های هدف طرح درمان:</span>
        <div className="flex flex-wrap gap-1.5">
          {plan.teeth_conditions.map((tc, idx) => (
            <div key={idx} className="bg-blue-50/50 border border-blue-100 rounded-lg px-2 py-1 text-[10px] flex items-center gap-1">
              <span className="font-mono font-bold text-blue-600 bg-white border border-blue-200 w-5 h-5 rounded-md flex items-center justify-center">
                {tc.number}
              </span>
              <span className="text-slate-600 font-semibold">
                {tc.condition === 'CARIED' ? 'ترمیم' : tc.condition === 'ROOT_CANAL' ? 'عصب‌کشی' : tc.condition === 'IMPLANT' ? 'کاشت ایمپلنت' : tc.condition === 'CROWN' ? 'روکش دندان' : 'کشیدن دندان'}
              </span>
            </div>
          ))}
          {plan.teeth_conditions.length === 0 && (
            <span className="text-[11px] text-slate-400 italic">هیچ دندان هدف مشخص نگشته است</span>
          )}
        </div>
      </div>

      {/* Pricing / Payments detailed card */}
      <div className="border-t border-slate-100 pt-3 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400 flex items-center gap-1.5">
            <CreditCard className="w-3.5 h-3.5 text-slate-400" />
            هزینه کل برآورد شده:
          </span>
          <span className="font-mono font-bold text-slate-800">{formatCurrency(plan.estimated_cost)}</span>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
            سهم بیمه طرف قرارداد:
          </span>
          <span className="font-mono text-teal-600 font-semibold">{formatCurrency(plan.insurance_coverage)}</span>
        </div>

        <div className="flex items-center justify-between text-xs font-bold pt-1.5 border-t border-dashed border-slate-100">
          <span className="text-slate-700 flex items-center gap-1.5">
            <ClipboardCheck className="w-3.5 h-3.5 text-brand-600" />
            خالص پرداختی بیمار:
          </span>
          <span className="font-mono text-brand-600 text-sm">
            {formatCurrency(Math.max(0, plan.estimated_cost - plan.insurance_coverage))}
          </span>
        </div>
      </div>
    </div>
  );
};
