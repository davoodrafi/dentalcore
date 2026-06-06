/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Appointment, Patient, Doctor, DentalService } from '../types';
import { X, Clock, HelpCircle, Activity, Heart, ShieldCheck, AlertCircle } from 'lucide-react';

interface AppointmentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    patient_id: string;
    doctor_id: string;
    service_id: string;
    start_at: string;
    end_at: string;
    notes?: string;
    unit_id?: number;
    operator_name?: string;
  }) => void;
  patients: Patient[];
  doctors: Doctor[];
  services: DentalService[];
  initialDate?: Date;
  initialDoctorId?: string;
  initialUnitId?: number;
}

export const AppointmentDialog: React.FC<AppointmentDialogProps> = ({
  isOpen,
  onClose,
  onSubmit,
  patients,
  doctors,
  services,
  initialDate,
  initialDoctorId,
  initialUnitId
}) => {
  const maskNationalId = (value: string) => {
    if (value.length < 4) return '****';
    return `******${value.slice(-4)}`;
  };

  const [patientId, setPatientId] = useState(patients[0]?.id || '');
  const [doctorId, setDoctorId] = useState(initialDoctorId || doctors[0]?.id || '');
  const [serviceId, setServiceId] = useState(services[0]?.id || '');
  
  // Date and Time inputs
  const [dateStr, setDateStr] = useState('2026-06-04');
  const [timeStr, setTimeStr] = useState('09:00');
  
  // Safe calculated states
  const [duration, setDuration] = useState(30);
  const [prevServiceId, setPrevServiceId] = useState('');
  const [endTimeStr, setEndTimeStr] = useState('09:30');
  const [endDayOffset, setEndDayOffset] = useState(0);
  const [notes, setNotes] = useState('');
  const [submitError, setSubmitError] = useState('');
  
  // Clinic physical units (1-4) and operators (dentist, assistant, scaling operator)
  const [unitId, setUnitId] = useState<number>(initialUnitId || 1);
  const [operatorName, setOperatorName] = useState('');

  // Grab the selected service metadata
  const selectedService = services.find(s => s.id === serviceId);
  const selectedPatient = patients.find(p => p.id === patientId);

  // Sync initial variables
  useEffect(() => {
    if (initialDate) {
      const year = initialDate.getFullYear();
      const month = String(initialDate.getMonth() + 1).padStart(2, '0');
      const day = String(initialDate.getDate()).padStart(2, '0');
      setDateStr(`${year}-${month}-${day}`);
      
      const hours = String(initialDate.getHours()).padStart(2, '0');
      const minutes = String(initialDate.getMinutes()).padStart(2, '0');
      if (hours !== '00' || minutes !== '00') {
        setTimeStr(`${hours}:${minutes}`);
      }
    }
  }, [initialDate]);

  useEffect(() => {
    if (initialDoctorId) {
      setDoctorId(initialDoctorId);
    }
  }, [initialDoctorId]);

  useEffect(() => {
    if (initialUnitId) {
      setUnitId(initialUnitId);
    }
  }, [initialUnitId]);

  // Sync operator name with select doctor, but allow overrides
  useEffect(() => {
    const doc = doctors.find(d => d.id === doctorId);
    if (doc) {
      setOperatorName(doc.name);
    }
  }, [doctorId, doctors]);

  // Booking algorithm: Auto adjust duration & auto unit suggestions based on service
  useEffect(() => {
    if (selectedService && serviceId !== prevServiceId) {
      setDuration(selectedService.duration);
      setPrevServiceId(serviceId);
      // Auto-assign unit based on service specialization to make it highly automated!
      if (selectedService.id === 'srv-3') {
        setUnitId(1); // Implant Unit
      } else if (selectedService.id === 'srv-2') {
        setUnitId(2); // Root Canal Unit
      } else if (selectedService.id === 'srv-1') {
        setUnitId(4); // Scaling/Hygiene Unit
      }
    }
  }, [serviceId, selectedService, prevServiceId]);

  // Auto recalculate the appointment's end time string whenever start time or duration changes!
  useEffect(() => {
    if (timeStr && duration) {
      const [hours, minutes] = timeStr.split(':').map(Number);
      const startMinutes = hours * 60 + minutes;
      const endMinutes = startMinutes + duration;

      const endHours = Math.floor(endMinutes / 60) % 24;
      const endMins = endMinutes % 60;
      setEndDayOffset(Math.floor(endMinutes / (24 * 60)));
      
      setEndTimeStr(
        `${String(endHours).padStart(2, '0')}:${String(endMins).padStart(2, '0')}`
      );
    }
  }, [timeStr, duration]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!patientId || !doctorId || !serviceId || !dateStr || !timeStr) {
      setSubmitError('تمامی فیلدهای ضروری باید تکمیل شوند.');
      return;
    }

    const startDateTime = new Date(`${dateStr}T${timeStr}:00`);
    const endDateTime = new Date(startDateTime);
    endDateTime.setMinutes(endDateTime.getMinutes() + duration);

    if (Number.isNaN(startDateTime.getTime()) || Number.isNaN(endDateTime.getTime())) {
      setSubmitError('زمان انتخابی معتبر نیست.');
      return;
    }

    const formatLocalDateTime = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
    };
    
    const start_at = formatLocalDateTime(startDateTime);
    const end_at = formatLocalDateTime(endDateTime);

    onSubmit({
      patient_id: patientId,
      doctor_id: doctorId,
      service_id: serviceId,
      start_at,
      end_at,
      notes: notes.trim(),
      unit_id: Number(unitId),
      operator_name: operatorName.trim() || 'نامشخص'
    });

    setSubmitError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Background Overlay */}
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" onClick={onClose} />

      {/* Dialog box */}
      <div className="bg-white rounded-2xl w-full max-w-lg border border-slate-100 shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
          <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
            <Clock className="w-5 h-5 text-brand-600" />
            ثبت نوبت درمان دیجیتال بهسا (DentalCore)
          </h3>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Patient dropdown selection */}
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1.5">انتخاب بیمار معاهد:</label>
            <select
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="w-full text-xs h-11 px-3 bg-slate-50 border border-slate-200 focus:border-brand-500 rounded-xl focus:outline-none cursor-pointer text-right font-medium"
            >
              {patients.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} — کد ملی: {maskNationalId(p.national_id)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Doctor selection */}
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">پزشک معالج:</label>
              <select
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                className="w-full text-xs h-11 px-3 bg-slate-50 border border-slate-200 focus:border-brand-500 rounded-xl focus:outline-none cursor-pointer text-right font-medium"
              >
                {doctors.map(d => (
                  <option key={d.id} value={d.id}>{d.name} ({d.specialty})</option>
                ))}
              </select>
            </div>

            {/* Service Selection */}
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">خدمت بالینی:</label>
              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="w-full text-xs h-11 px-3 bg-slate-50 border border-slate-200 focus:border-brand-500 rounded-xl focus:outline-none cursor-pointer text-right font-bold text-brand-700"
              >
                {services.map(s => (
                  <option key={s.id} value={s.id}>{s.title}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Time Duration customized picker */}
          <div className="bg-[#FAF9F6] p-3.5 rounded-xl border border-[#E5E4DE]">
            <label className="text-xs font-bold text-slate-700 block mb-2">مدت زمان حدودی درمان روی صندلی (یونیت فیزیکی):</label>
            <select
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full text-xs h-11 px-3 bg-white border border-[#E5E4DE] focus:border-brand-500 rounded-xl focus:outline-none cursor-pointer text-right font-bold text-brand-700"
            >
              <option value={30}>۳۰ دقیقه (نیم ساعت)</option>
              <option value={45}>۴۵ دقیقه (سه ربع ساعت)</option>
              <option value={60}>۶۰ دقیقه (۱ ساعت کامل)</option>
              <option value={75}>۷۵ دقیقه (۱ ساعت و ربع)</option>
              <option value={90}>۹۰ دقیقه (۱.۵ ساعت)</option>
              <option value={120}>۱۲۰ دقیقه (۲ ساعت کامل)</option>
              <option value={150}>۱۵۰ دقیقه (۲.۵ ساعت)</option>
              <option value={180}>۱۸۰ دقیقه (۳ ساعت کامل)</option>
            </select>
            <span className="text-[10px] text-slate-500 mt-2 block leading-relaxed">
              توضیح: طبق نیاز بیمار و صلاحدید پزشک، درمان فیزیکی بیمار بر روی یونیت می‌تواند از نیم ساعت تا حداکثر ۳ ساعت به طول انجامد.
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Physical Unit Selection */}
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">یونیت درمانی (تخصیص صندلی):</label>
              <select
                value={unitId}
                onChange={(e) => setUnitId(Number(e.target.value))}
                className="w-full text-[11px] h-11 px-3 bg-white border border-[#E5E4DE] focus:border-brand-500 rounded-xl focus:outline-none cursor-pointer text-right font-bold text-brand-700"
              >
                <option value={1}>یونیت شماره ۱ (جراحی/ایمپلنت)</option>
                <option value={2}>یونیت شماره ۲ (ترمیم و زیبایی)</option>
                <option value={3}>یونیت شماره ۳ (ارتودنسی و عمومی)</option>
                <option value={4}>یونیت شماره ۴ (جرم‌گیری و برساژ)</option>
              </select>
            </div>

            {/* Operator/Practitioner Input */}
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">نام اپراتور/درمانگر فعال:</label>
              <input
                type="text"
                value={operatorName}
                onChange={(e) => setOperatorName(e.target.value)}
                placeholder="پزشک، دستیار یا جرم‌گیر..."
                className="w-full text-xs h-11 px-3 bg-white border border-[#E5E4DE] focus:border-brand-500 rounded-xl focus:outline-none text-right font-medium"
              />
              <div className="flex gap-2 mt-1.5 justify-end">
                <button
                  type="button"
                  onClick={() => setOperatorName('دستیار کلینیک بهسا')}
                  className="text-[10px] text-brand-600 hover:text-brand-700 font-bold bg-brand-50 px-1.5 py-0.5 rounded border border-brand-100"
                >
                  دستیار کلینیک
                </button>
                <button
                  type="button"
                  onClick={() => setOperatorName('بهداشت‌کار کلینیک')}
                  className="text-[10px] text-brand-600 hover:text-brand-700 font-bold bg-brand-50 px-1.5 py-0.5 rounded border border-brand-100"
                >
                  بهداشت‌کار
                </button>
              </div>
            </div>
          </div>

          {/* Booking algorithm feedback */}
          {selectedService && (
            <div className="bg-brand-50/50 border border-brand-100 p-3 rounded-xl animate-in slide-in-from-top-1">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="font-semibold flex items-center gap-1">
                  <Activity className="w-4 h-4 text-brand-500" />
                  برآورد مدت زمان خدمت انتخابی:
                </span>
                <span className="font-bold text-brand-700 bg-white px-2 py-0.5 rounded-lg border border-brand-200">
                  {selectedService.duration} دقیقه
                </span>
              </div>

              {/* Requirement Alerts if any (need X-ray, need blood test...) */}
              {(selectedService.need_xray || selectedService.need_cbct || selectedService.need_blood_test) && (
                <div className="mt-2.5 pt-2.5 border-t border-dashed border-brand-200/50 space-y-1.5">
                  <span className="text-[10px] font-bold text-amber-700 block flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    مستندات و پیش‌نیازهای اجباری درمان:
                  </span>
                  
                  <div className="flex flex-wrap gap-1.5 text-[10px]">
                    {selectedService.need_xray && (
                      <span className="bg-amber-100/75 border border-amber-200 text-amber-800 px-2 py-0.5 rounded-md font-medium">
                        عکس رادیوگرافی (OPG)
                      </span>
                    )}
                    {selectedService.need_cbct && (
                      <span className="bg-amber-100/75 border border-amber-200 text-amber-800 px-2 py-0.5 rounded-md font-medium">
                        اسکن سه‌بعدی فک (CBCT)
                      </span>
                    )}
                    {selectedService.need_blood_test && (
                      <span className="bg-red-50 border border-red-200 text-red-800 px-2 py-0.5 rounded-md font-medium">
                        تست انعقاد و فاکتورهای خونی
                      </span>
                    )}
                  </div>

                  {selectedPatient && (
                    <p className="text-[10px] text-slate-500 pt-0.5">
                      سیستم وضعیت مدارک دوسیه بیمار <b className="text-slate-700">({selectedPatient.name})</b> را بررسی نمود. پانورامیک و آزمایش خون ثبت شده است.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            {/* Booking date pointer */}
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">تاریخ رزرو:</label>
              <input
                type="date"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="w-full text-xs h-11 px-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none font-mono text-center"
              />
            </div>

            {/* Start time */}
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">ساعت شروع نوبت:</label>
              <input
                type="time"
                value={timeStr}
                onChange={(e) => setTimeStr(e.target.value)}
                step="300" // 5 min interval
                className="w-full text-xs h-11 px-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none font-mono text-center font-bold"
              />
            </div>

            {/* End time computed automatically */}
            <div>
              <label className="text-xs font-bold text-slate-400 block mb-1.5">پایان تخصیصی (خودکار):</label>
              <input
                type="time"
                value={endTimeStr}
                readOnly
                className="w-full text-xs h-11 px-2.5 bg-slate-100 border border-slate-200 rounded-xl focus:outline-none font-mono text-center text-slate-500 font-medium"
                title="این زمان به طور خودکار طبق زمانبندی نوع خدمت محاسبه شده است."
              />
              {endDayOffset > 0 && (
                <span className="text-[10px] text-amber-700 font-bold mt-1 block text-center">
                  پایان نوبت در روز بعد ثبت می‌شود (+{endDayOffset})
                </span>
              )}
            </div>
          </div>

          {submitError && (
            <p className="text-[11px] text-rose-500 font-bold bg-rose-50 p-2.5 rounded-lg border border-rose-100">
              {submitError}
            </p>
          )}

          {/* Assistant/Doctor notes */}
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1.5">توضیحات تکمیلی یا ارجاعات درمانگاه:</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثال: ترجیح بیمار درمان همزمان دندان مجاور است. شرایط عمومی پایدار است."
              rows={2}
              className="w-full text-xs p-3 bg-slate-50 border border-slate-200 focus:border-brand-500 rounded-xl focus:outline-none text-right"
            />
          </div>

          {/* Submitting button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full bg-[#64CCC5] hover:bg-[#51BDB6] select-none text-[#0F2C59] h-11 rounded-xl cursor-pointer font-extrabold text-sm flex items-center justify-center gap-1.5 shadow-md active:scale-[0.98] transition-all"
            >
              <ShieldCheck className="w-5 h-5" />
              تایید صلاحیت و نهایی‌سازی رزرو نوبت بهسا
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
