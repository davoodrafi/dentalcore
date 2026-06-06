/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Patient, TreatmentPlan, Doctor, ToothCondition } from '../types';
import { TreatmentPlanCard } from './TreatmentPlanCard';
import { DentalChart } from './DentalChart';
import { 
  User, Phone, FileSpreadsheet, Paperclip, AlertTriangle, Plus, FileText, Upload, Check, ChevronLeft, ChevronRight, RefreshCw, Star
} from 'lucide-react';

interface PatientSidebarProps {
  patients: Patient[];
  activePatientId: string | null;
  onSelectPatient: (id: string) => void;
  onAddHistory: (patientId: string, historyItem: string) => void;
  doctors: Doctor[];
  treatmentPlans: TreatmentPlan[];
  onAddTreatmentPlan: (plan: Omit<TreatmentPlan, 'id' | 'created_at'>) => void;
  onUpdateTreatmentPlanStatus: (id: string, status: TreatmentPlan['status']) => void;
  onDeleteTreatmentPlan: (id: string) => void;
  onUpdateToothCondition: (patientId: string, toothNumber: number, cond: ToothCondition['condition']) => void;
  activeToothConditions: ToothCondition[];
}

export const PatientSidebar: React.FC<PatientSidebarProps> = ({
  patients,
  activePatientId,
  onSelectPatient,
  onAddHistory,
  doctors,
  treatmentPlans,
  onAddTreatmentPlan,
  onUpdateTreatmentPlanStatus,
  onDeleteTreatmentPlan,
  onUpdateToothCondition,
  activeToothConditions
}) => {
  const maskNationalId = (value: string) => {
    if (value.length < 4) return '****';
    return `******${value.slice(-4)}`;
  };

  const [activeTab, setActiveTab] = useState<'profile' | 'chart' | 'plan' | 'files'>('profile');
  const [newHistoryItem, setNewHistoryItem] = useState('');
  const [newPlanTitle, setNewPlanTitle] = useState('');
  const [newPlanCost, setNewPlanCost] = useState('15000000'); // defaults
  const [newPlanDoctor, setNewPlanDoctor] = useState(doctors[0]?.id || '');
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<{name: string, size: string, date: string}[]>([
    { name: 'panoramic_xray_lrg.png', size: '4.8 MB', date: '۱۴۰۲/۱۱/۱۲' },
    { name: 'cbc_blood_test_results.pdf', size: '1.2 MB', date: '۱۴۰۳/۰۲/۱۵' }
  ]);

  const activePatient = patients.find(p => p.id === activePatientId) || patients[0];

  if (!activePatient) {
    return (
      <div className="bg-white p-6 rounded-2xl border border-slate-100 text-center text-slate-400">
        بیماری در کلینیک ثبت نشده است.
      </div>
    );
  }

  const patientPlans = treatmentPlans.filter(p => p.patient_id === activePatient.id);

  const handleAddHistory = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanText = newHistoryItem.trim();
    if (!cleanText) return;
    onAddHistory(activePatient.id, cleanText);
    setNewHistoryItem('');
  };

  const handleCreatePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlanTitle.trim()) return;
    
    // Grab selected tooth conditions from chart to create plan targets
    const selectedConditions = activeToothConditions.filter(tc => tc.condition !== 'HEALTHY');

    onAddTreatmentPlan({
      patient_id: activePatient.id,
      title: newPlanTitle.trim(),
      doctor_id: newPlanDoctor,
      status: 'ACTIVE',
      teeth_conditions: selectedConditions.length > 0 ? selectedConditions : [
        { number: 16, condition: 'CARIED', notes: 'پوسیدگی اکلوزال دندان ۱۶' }
      ],
      estimated_cost: Number(newPlanCost) || 15000000,
      insurance_coverage: Math.round((Number(newPlanCost) || 15000000) * 0.15) // mock insurance %15
    });

    setNewPlanTitle('');
    setActiveTab('plan');
  };

  // Drag and drop mechanics
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setUploadedFiles(prev => [
        {
          name: file.name,
          size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
          date: 'امروز (لحظاتی قبل)'
        },
        ...prev
      ]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadedFiles(prev => [
        {
          name: file.name,
          size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
          date: 'امروز (لحظاتی قبل)'
        },
        ...prev
      ]);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E5E4DE] shadow-xs overflow-hidden flex flex-col h-full">
      {/* Patient selector bar */}
      <div className="p-4 bg-[#F2F0E9]/30 border-b border-[#E5E4DE] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-600 flex items-center justify-center font-bold text-sm">
            {activePatient.name.charAt(0)}
          </div>
          <div className="flex flex-col text-right">
            <select
              value={activePatient.id}
              onChange={(e) => onSelectPatient(e.target.value)}
              className="font-bold text-slate-800 text-sm bg-transparent border-none p-0 focus:ring-0 cursor-pointer text-right w-fit max-w-44 focus:outline-none"
            >
              {patients.map(p => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <span className="text-[10px] text-slate-400 font-mono mt-0.5">کد ملی: {maskNationalId(activePatient.national_id)}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#E5E4DE] text-xs font-semibold bg-[#F2F0E9]/20">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex-1 py-3 text-center transition-all cursor-pointer ${activeTab === 'profile' ? 'border-b-2 border-brand-600 text-brand-600 bg-white' : 'text-slate-500 hover:text-slate-800'}`}
        >
          مشخصات کلی
        </button>
        <button
          onClick={() => setActiveTab('chart')}
          className={`flex-1 py-3 text-center transition-all cursor-pointer ${activeTab === 'chart' ? 'border-b-2 border-brand-600 text-brand-600 bg-white' : 'text-slate-500 hover:text-slate-800'}`}
        >
          دنتال چارت
        </button>
        <button
          onClick={() => setActiveTab('plan')}
          className={`flex-1 py-3 text-center transition-all cursor-pointer ${activeTab === 'plan' ? 'border-b-2 border-brand-600 text-brand-600 bg-white' : 'text-slate-500 hover:text-slate-800'}`}
        >
          طرح‌های درمان ({patientPlans.length})
        </button>
        <button
          onClick={() => setActiveTab('files')}
          className={`flex-1 py-3 text-center transition-all cursor-pointer ${activeTab === 'files' ? 'border-b-2 border-brand-600 text-brand-600 bg-white' : 'text-slate-500 hover:text-slate-800'}`}
        >
          مدارک پزشکی ({uploadedFiles.length})
        </button>
      </div>

      {/* Tab Contents */}
      <div className="p-4 flex-1 overflow-y-auto max-h-[580px]">
        {activeTab === 'profile' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Core details */}
            <div className="grid grid-cols-2 gap-3 text-xs bg-[#FAF9F6] p-3 rounded-xl border border-[#E5E4DE]">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-slate-400">شماره تماس:</span>
                <span className="font-semibold text-slate-700 flex items-center gap-1 font-mono">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {activePatient.phone}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] text-slate-400">سن و جنسیت:</span>
                <span className="font-semibold text-slate-700">
                  {activePatient.age} سال — {activePatient.gender === 'MALE' ? 'مرد' : 'زن'}
                </span>
              </div>
              <div className="flex flex-col col-span-2 gap-1 pt-1.5 border-t border-slate-200/50">
                <span className="text-[10px] text-slate-400">آخرین مراجعه به کلینیک بهسا:</span>
                <span className="font-semibold text-slate-700 font-mono">{activePatient.last_visit || 'نخستین مراجعه'}</span>
              </div>
            </div>

            {/* Medical alert / warnings */}
            <div className="border border-amber-100 bg-amber-50/50 p-3.5 rounded-xl">
              <div className="flex items-center gap-2 mb-2 text-amber-700 font-bold text-xs">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                سوابق بالینی و هشدارهای سیستم
              </div>
              
              <ul className="space-y-1 text-[11px] text-slate-600 mr-4 list-disc">
                {activePatient.history && activePatient.history.length > 0 ? (
                  activePatient.history.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))
                ) : (
                  <li className="text-slate-400 list-none mr-0 italic">هیچ هشدار بالینی ثبت نگردیده است</li>
                )}
              </ul>

              <form onSubmit={handleAddHistory} className="mt-3 flex gap-1.5">
                <input
                  type="text"
                  placeholder="افزودن حساسیت یا هشدار جدید..."
                  value={newHistoryItem}
                  onChange={(e) => setNewHistoryItem(e.target.value)}
                  className="flex-1 text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-right"
                />
                <button
                  type="submit"
                  className="bg-[#64CCC5] hover:bg-[#51BDB6] text-[#0F2C59] rounded-lg px-2.5 py-1.5 cursor-pointer flex items-center justify-center transition-colors text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>

            {/* Quick action button to trigger plan generation */}
            <div className="border border-dotted border-slate-200 p-3.5 rounded-xl">
              <span className="text-xs font-bold text-slate-700 block mb-2">تدوین سریع طرح درمان بهسا:</span>
              <div className="space-y-2.5">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">عنوان درمان:</label>
                  <input
                    type="text"
                    value={newPlanTitle}
                    onChange={(e) => setNewPlanTitle(e.target.value)}
                    placeholder="مثال: جرمگیری به همراه ترمیم دندان ۱۴"
                    className="w-full text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">هزینه کل (ریال):</label>
                    <input
                      type="number"
                      value={newPlanCost}
                      onChange={(e) => setNewPlanCost(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-left"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">پزشک معالج مسئول:</label>
                    <select
                      value={newPlanDoctor}
                      onChange={(e) => setNewPlanDoctor(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-right"
                    >
                      {doctors.map(d => (
                        <option key={d.id} value={d.id}>{d.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCreatePlan}
                  className="w-full bg-[#64CCC5] hover:bg-[#51BDB6] text-[#0F2C59] rounded-xl py-2 cursor-pointer font-extrabold text-xs flex items-center justify-center gap-1 transition-all"
                >
                  <FileText className="w-4 h-4" />
                  صدور طرح درمان جدید
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'chart' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <DentalChart
              conditions={activeToothConditions}
              patientAge={activePatient.age}
              onRecordHistory={(entry) => onAddHistory(activePatient.id, entry)}
              onToothClick={(num, cond) => onUpdateToothCondition(activePatient.id, num, cond)}
            />

            <div className="bg-[#FAF9F6] border border-[#E5E4DE] rounded-xl p-3">
              <span className="text-[11px] font-bold text-slate-600 block mb-2">دندان‌های انتخاب شده برای طرح درمان</span>
              <div className="flex flex-wrap gap-1.5">
                {activeToothConditions.filter(tc => tc.condition !== 'HEALTHY').map((tc) => (
                  <span key={`plan-tooth-${tc.number}`} className="px-2 py-1 rounded-lg text-[10px] font-bold bg-white border border-slate-200 text-slate-700">
                    دندان {tc.number}
                  </span>
                ))}
                {activeToothConditions.filter(tc => tc.condition !== 'HEALTHY').length === 0 && (
                  <span className="text-[10px] text-slate-400 italic">هنوز دندانی برای طرح درمان انتخاب نشده است</span>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'plan' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-1">
              <span className="text-xs font-bold text-slate-700">طرح‌های درمانی صادر شده بیمار</span>
              <span className="text-[10px] text-slate-400">کل مبالغ: {patientPlans.reduce((sum, p) => sum + p.estimated_cost, 0).toLocaleString('fa-IR')} ریال</span>
            </div>
            
            {patientPlans.map(p => {
              const doc = doctors.find(d => d.id === p.doctor_id);
              return (
                <TreatmentPlanCard
                  key={p.id}
                  plan={p}
                  doctor={doc}
                  onStatusChange={onUpdateTreatmentPlanStatus}
                  onDelete={onDeleteTreatmentPlan}
                />
              );
            })}

            {patientPlans.length === 0 && (
              <div className="text-center py-8 text-xs text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                هیچ طرح درمانی برای این بیمار وجود ندارد. با استفاده از تب مشخصات یا دنتال چارت یک طرح صادر کنید.
              </div>
            )}
          </div>
        )}

        {activeTab === 'files' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Drag and drop module */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all duration-200
                ${dragActive ? 'border-brand-500 bg-brand-50/50' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/30'}
              `}
            >
              <input
                type="file"
                id="file-upload"
                multiple
                className="hidden"
                onChange={handleFileSelect}
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <Upload className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                <span className="text-xs block font-bold text-slate-700 mb-1">بارگذاری فایل‌های رادیوگرافی (X-Ray / CBCT)</span>
                <span className="text-[10px] text-slate-400 block">فایل را به این باکس بکشید یا جهت انتخاب کلیک کنید</span>
              </label>
            </div>

            {/* Diagnostic checklist verification status */}
            <div className="bg-[#FAF9F6] border border-[#E5E4DE] p-3 rounded-xl space-y-2.5">
              <span className="text-[11px] font-bold text-slate-600 block">وضعیت گواهی و چک‌لیست‌های بیمار:</span>
              
              <div className="flex items-center justify-between text-xs p-1.5 bg-white rounded-lg border border-[#E5E4DE]">
                <span className="text-[#1F2418] flex items-center gap-1.5 text-[11px]">
                  عکس پانورامیک دندانپزشکی (Panoramic X-Ray)?
                </span>
                <span className="flex items-center gap-1 font-bold text-brand-700 text-[10px] bg-brand-100 px-2 py-0.5 rounded-md">
                  <Check className="w-3.5 h-3.5" /> موجود
                </span>
              </div>

              <div className="flex items-center justify-between text-xs p-1.5 bg-white rounded-lg border border-[#E5E4DE] font-mono">
                <span className="text-[#1F2418] flex items-center gap-1.5 text-[11px] font-sans">
                  برگه تست انعقاد خون (کارهای تهاجمی/ایمپلنت)?
                </span>
                <span className="flex items-center gap-1 font-bold text-brand-700 text-[10px] bg-brand-100 px-2 py-0.5 rounded-md">
                  <Check className="w-3.5 h-3.5" /> موجود
                </span>
              </div>

              <div className="flex items-center justify-between text-xs p-1.5 bg-white rounded-lg border border-[#E5E4DE]">
                <span className="text-[#1F2418] flex items-center gap-1.5 text-[11px]">
                  سونوگرافی یا سی‌تی اسکن فک (CBCT)?
                </span>
                <span className="flex items-center gap-1 font-bold text-slate-400 text-[10px] bg-slate-100 px-2 py-0.5 rounded-md">
                  نیاز به اقدام
                </span>
              </div>
            </div>

            {/* Uploaded File lists */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-705 block">لیست پیوست‌ها و فایل‌های پزشکی:</span>
              {uploadedFiles.map((f, i) => (
                <div key={i} className="flex items-center justify-between p-2.5 bg-white border border-[#E5E4DE] rounded-xl hover:bg-[#FAF9F6] transition-colors">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-brand-100 text-brand-700 flex items-center justify-center shrink-0">
                      <Paperclip className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col text-right">
                      <span className="text-xs font-semibold text-slate-700 truncate max-w-44 font-mono">{f.name}</span>
                      <span className="text-[10px] text-slate-400 mt-0.5">{f.size} — ثبت شده {f.date}</span>
                    </div>
                  </div>
                  
                  <span className="text-[10px] text-slate-400 hover:text-slate-750 cursor-pointer font-bold">نمایش</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
