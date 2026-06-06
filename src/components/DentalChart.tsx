/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ToothCondition } from '../types';
import { Heart, Activity } from 'lucide-react';

interface DentalChartProps {
  conditions: ToothCondition[];
  onToothClick?: (toothNumber: number, currentCondition: ToothCondition['condition']) => void;
  patientAge?: number;
  onRecordHistory?: (historyEntry: string) => void;
  readOnly?: boolean;
}

export const DentalChart: React.FC<DentalChartProps> = ({
  conditions,
  onToothClick,
  patientAge,
  onRecordHistory,
  readOnly = false
}) => {
  const [selectedTooth, setSelectedTooth] = useState<number | null>(null);
  const [recordMode, setRecordMode] = useState<'PLAN' | 'HISTORY'>('PLAN');

  const isPrimaryDentition = typeof patientAge === 'number' && patientAge < 12;

  // FDI World Dental Federation notation
  const upperRight = isPrimaryDentition ? [55, 54, 53, 52, 51] : [18, 17, 16, 15, 14, 13, 12, 11];
  const upperLeft = isPrimaryDentition ? [61, 62, 63, 64, 65] : [21, 22, 23, 24, 25, 26, 27, 28];
  const lowerRight = isPrimaryDentition ? [85, 84, 83, 82, 81] : [48, 47, 46, 45, 44, 43, 42, 41];
  const lowerLeft = isPrimaryDentition ? [71, 72, 73, 74, 75] : [31, 32, 33, 34, 35, 36, 37, 38];

  const getToothCondition = (num: number): ToothCondition['condition'] => {
    const match = conditions.find(c => c.number === num);
    return match ? match.condition : 'HEALTHY';
  };

  const getToothColor = (condition: ToothCondition['condition']): { bg: string, text: string, border: string, textFa: string } => {
    switch (condition) {
      case 'CARIED':
        return { bg: 'bg-rose-50 hover:bg-rose-100', text: 'text-rose-600', border: 'border-rose-400', textFa: 'پوسیده' };
      case 'MISSING':
        return { bg: 'bg-slate-100 hover:bg-slate-200 line-through opacity-40', text: 'text-slate-400', border: 'border-slate-300 border-dashed', textFa: 'غایب' };
      case 'ROOT_CANAL':
        return { bg: 'bg-amber-50 hover:bg-amber-100', text: 'text-amber-600 border-double border-4', border: 'border-amber-400', textFa: 'درمان ریشه' };
      case 'CROWN':
        return { bg: 'bg-sky-50 hover:bg-sky-100', text: 'text-sky-600', border: 'border-sky-400 border-2', textFa: 'روکش' };
      case 'IMPLANT':
        return { bg: 'bg-teal-50 hover:bg-teal-100', text: 'text-teal-700', border: 'border-teal-500 border-[3px]', textFa: 'ایمپلنت' };
      default:
        return { bg: 'bg-brand-50 hover:bg-brand-100/70', text: 'text-brand-700', border: 'border-brand-500/20', textFa: 'سالم' };
    }
  };

  const handleToothClick = (num: number) => {
    if (readOnly) return;
    setSelectedTooth(selectedTooth === num ? null : num);
  };

  const treatmentLabelByCondition: Record<ToothCondition['condition'], string> = {
    HEALTHY: 'کنترل و بدون اقدام درمانی',
    CARIED: 'ترمیم پوسیدگی',
    ROOT_CANAL: 'درمان ریشه',
    MISSING: 'نیاز به جایگزینی',
    CROWN: 'روکش دندانی',
    IMPLANT: 'کاشت ایمپلنت'
  };

  const renderToothRow = (toothList: number[], label: string, archClass: string) => (
    <div className="flex flex-col items-center">
      <span className="text-[10px] font-semibold text-slate-500 mb-2">{label}</span>
      <div className={`w-full border border-[#E5E4DE] bg-gradient-to-b from-[#FFF6F8] to-white p-3 ${archClass}`}>
        <div className="flex flex-row-reverse justify-center gap-1.5 overflow-x-auto p-1">
        {toothList.map(num => {
          const condition = getToothCondition(num);
          const style = getToothColor(condition);
          const isSelected = selectedTooth === num;

          return (
            <div key={num} className="relative">
              <button
                onClick={() => handleToothClick(num)}
                className={`w-9 h-12 flex flex-col justify-between items-center p-1 rounded-2xl border text-center transition-all duration-150 cursor-pointer ${style.bg} ${style.border} ${isSelected ? 'ring-2 ring-brand-500 scale-105 z-10 shadow-xs' : ''}`}
                title={`دندان ${num}: ${style.textFa}`}
              >
                <span className="text-[10px] font-mono font-bold text-slate-400 leading-none">{num}</span>
                {/* Visual indicator of tooth */}
                <div className={`w-3.5 h-3.5 rounded-sm flex items-center justify-center shrink-0 ${style.text}`}>
                  {condition === 'HEALTHY' && <Heart className="w-2.5 h-2.5 fill-brand-500 stroke-none" />}
                  {condition === 'CARIED' && <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />}
                  {condition === 'ROOT_CANAL' && <Activity className="w-3 h-3 text-amber-500" />}
                  {condition === 'CROWN' && <div className="w-3 h-2 bg-sky-500 rounded-xs" />}
                  {condition === 'IMPLANT' && <div className="w-2.5 h-3.5 bg-teal-600 rounded-sm relative after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:bg-slate-300" />}
                </div>
                <span className="text-[9px] font-bold text-slate-700 leading-none">
                  {condition === 'HEALTHY' ? 'س' : condition === 'CARIED' ? 'پ' : condition === 'ROOT_CANAL' ? 'ع' : condition === 'MISSING' ? 'غ' : condition === 'CROWN' ? 'ر' : 'ای'}
                </span>
              </button>
            </div>
          );
        })}
        </div>
      </div>
    </div>
  );

  const conditionActions: Array<{ id: ToothCondition['condition']; title: string; color: string }> = [
    { id: 'HEALTHY', title: 'سالم', color: 'bg-emerald-500' },
    { id: 'CARIED', title: 'پوسیدگی', color: 'bg-rose-500' },
    { id: 'ROOT_CANAL', title: 'عصب کشی', color: 'bg-amber-500' },
    { id: 'MISSING', title: 'غایب', color: 'bg-slate-400' },
    { id: 'CROWN', title: 'روکش', color: 'bg-sky-500' },
    { id: 'IMPLANT', title: 'ایمپلنت', color: 'bg-teal-600' }
  ];

  return (
    <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl relative">
      <div className="mb-3 p-2.5 rounded-xl bg-white border border-[#E5E4DE] flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-700">
            نوع چارت: {isPrimaryDentition ? 'دندان‌های شیری کودک (Primary)' : 'دندان‌های دائمی (Permanent)'}
          </span>
          {typeof patientAge === 'number' && (
            <span className="text-[10px] font-mono text-slate-500">سن بیمار: {patientAge} سال</span>
          )}
        </div>

        {!readOnly && (
          <div className="flex items-center gap-1.5 bg-[#FAF9F6] rounded-lg p-1 border border-[#E5E4DE]">
            <button
              onClick={() => setRecordMode('PLAN')}
              className={`flex-1 px-2 py-1.5 rounded-md text-[10px] font-bold transition-all cursor-pointer ${recordMode === 'PLAN' ? 'bg-white text-brand-700 border border-brand-200' : 'text-slate-500'}`}
            >
              انتخاب برای طرح درمان
            </button>
            <button
              onClick={() => setRecordMode('HISTORY')}
              className={`flex-1 px-2 py-1.5 rounded-md text-[10px] font-bold transition-all cursor-pointer ${recordMode === 'HISTORY' ? 'bg-white text-brand-700 border border-brand-200' : 'text-slate-500'}`}
            >
              ثبت در سابقه درمان
            </button>
          </div>
        )}
      </div>

      <div className="space-y-4 max-w-full overflow-x-auto pb-2">
        {/* Upper Jaw */}
        <div className="bg-white p-3 rounded-xl border border-dotted border-slate-200">
          <div className="text-center text-[10px] font-bold text-slate-500 mb-2">قوس دندانی بالا</div>
          <div className="grid grid-cols-2 gap-4 divide-x divide-slate-100 divide-dashed flex-row-reverse">
            {renderToothRow(upperRight, "نیم‌فک بالا راست", "rounded-[28px_28px_40px_40px]")}
            <div className="pl-4">
              {renderToothRow(upperLeft, "نیم‌فک بالا چپ", "rounded-[28px_28px_40px_40px]")}
            </div>
          </div>
        </div>

        {/* Lower Jaw */}
        <div className="bg-white p-3 rounded-xl border border-dotted border-slate-200">
          <div className="text-center text-[10px] font-bold text-slate-500 mb-2">قوس دندانی پایین</div>
          <div className="grid grid-cols-2 gap-4 divide-x divide-slate-100 divide-dashed flex-row-reverse">
            {renderToothRow(lowerRight, "نیم‌فک پایین راست", "rounded-[40px_40px_28px_28px]")}
            <div className="pl-4">
              {renderToothRow(lowerLeft, "نیم‌فک پایین چپ", "rounded-[40px_40px_28px_28px]")}
            </div>
          </div>
        </div>
      </div>

      {/* Legend and Hint at the bottom */}
      <div className="mt-4 pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <p className="text-[10px] text-slate-500 font-medium">روی هر دندان کلیک کنید و وضعیت را برای طرح درمان یا سابقه درمان بیمار ثبت کنید</p>
        {!readOnly && (
          <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-500 justify-end">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-brand-500" />سالم</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500" />پوسیده</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" />عصب‌کشی</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-sky-500" />روکش</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-teal-600" />ایمپلنت</span>
          </div>
        )}
      </div>

      {selectedTooth && !readOnly && (
        <div className="mt-3 p-3 bg-brand-50 border border-brand-100 rounded-xl flex flex-wrap items-center justify-between gap-2.5 animate-in slide-in-from-bottom-2 duration-150">
          <span className="text-xs font-bold text-slate-700">
            {recordMode === 'PLAN' ? 'ثبت در طرح درمان' : 'ثبت در سابقه درمان'} برای دندان شماره <span className="font-mono text-brand-600 bg-white px-2 py-0.5 rounded-lg border border-brand-200">{selectedTooth}</span>:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {conditionActions.map(item => (
              <button
                key={item.id}
                onClick={() => {
                  if (onToothClick) {
                    onToothClick(selectedTooth, item.id as ToothCondition['condition']);
                  }

                  if (recordMode === 'HISTORY' && onRecordHistory) {
                    const historyText = `دندان ${selectedTooth}: ${treatmentLabelByCondition[item.id]}`;
                    onRecordHistory(historyText);
                  }

                  setSelectedTooth(null);
                }}
                className="px-2 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-[10px] font-bold text-slate-700 cursor-pointer flex items-center gap-1.5 focus:outline-none transition-all active:scale-95"
              >
                <span className={`w-2 h-2 rounded-full ${item.color}`} />
                {item.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
