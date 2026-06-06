/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Appointment, Patient, Doctor, DentalService } from '../types';
import { 
  Calendar as CalendarIcon, Clock, ChevronRight, ChevronLeft, Layers, UserCircle2, Settings2, Trash2, CheckCircle, Play, AlertCircle, RefreshCw, Plus
} from 'lucide-react';
import { formatToJalali, toPersianDigits, checkIfHoliday, isDateBeforeToday } from '../utils/jalali';

interface AppointmentCalendarProps {
  appointments: Appointment[];
  patients: Patient[];
  doctors: Doctor[];
  services: DentalService[];
  selectedDate: Date;
  selectedDoctorId: string | 'all';
  onUpdateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  onDeleteAppointment: (id: string) => void;
  onModifyAppointmentTime: (id: string, hoursShift: number, newDocId?: string) => void;
  onSlotDoubleClick: (date: Date, doctorId?: string, unitId?: number) => void;
  onSelectDate?: (date: Date) => void;
}

export const AppointmentCalendar: React.FC<AppointmentCalendarProps> = ({
  appointments,
  patients,
  doctors,
  services,
  selectedDate,
  selectedDoctorId,
  onUpdateAppointmentStatus,
  onDeleteAppointment,
  onModifyAppointmentTime,
  onSlotDoubleClick,
  onSelectDate
}) => {
  const [calendarView, setCalendarView] = useState<'day' | 'week' | 'resources' | 'units'>('day');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const PERSIAN_WEEKDAY_BY_JS_DAY = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه'];

  const holidayInfo = checkIfHoliday(selectedDate);
  const isSelectedDateHoliday = holidayInfo.isHoliday;
  const isPast = isDateBeforeToday(selectedDate);

  const clinicUnits = [
    { id: 1, name: 'یونیت شماره ۱ (جراحی/ایمپلنت)', specialty: 'بخش جراحی علمی و کاشت ایمپلنت', color: '#5A634D' },
    { id: 2, name: 'یونیت شماره ۲ (ترمیم و عصب‌کشی)', specialty: 'بخش عصب‌کشی و ترمیم تخصصی', color: '#3b82f6' },
    { id: 3, name: 'یونیت شماره ۳ (ارتودنسی و عمومی)', specialty: 'بخش ارتودنسی و درمان‌های عمومی', color: '#10b981' },
    { id: 4, name: 'یونیت شماره ۴ (بهداشت و جرم‌گیری)', specialty: 'بخش جرم‌گیری، برساژ و لثه', color: '#ec4899' },
  ];

  // Hours of clinic operation
  const workingHours = [
    '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'
  ];

  // Map dates matching selectedDate
  const getSelectedDateString = (offset = 0) => {
    const target = new Date(selectedDate);
    target.setDate(target.getDate() + offset);
    const y = target.getFullYear();
    const m = String(target.getMonth() + 1).padStart(2, '0');
    const d = String(target.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const activeDateStr = getSelectedDateString(0);

  // Filter appointments for the focused date and selected doctor filter
  const currentFilteredAppts = appointments.filter(appt => {
    const apptDate = appt.start_at.split('T')[0];
    const matchesDate = apptDate === activeDateStr;
    const matchesDoctor = selectedDoctorId === 'all' || appt.doctor_id === selectedDoctorId;
    return matchesDate && matchesDoctor;
  });

  const getStatusStyle = (status: Appointment['status']) => {
    switch (status) {
      case 'PENDING':
        return 'bg-amber-50 text-amber-700 border-amber-300';
      case 'CONFIRMED':
        return 'bg-blue-50 text-blue-700 border-blue-400';
      case 'IN_PROGRESS':
        return 'bg-brand-50 text-brand-700 border-brand-500 animate-pulse';
      case 'COMPLETED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-400';
      case 'CANCELED':
        return 'bg-rose-50 text-rose-600 border-rose-300 line-through';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  const getStatusBadge = (status: Appointment['status']) => {
    switch (status) {
      case 'PENDING': return 'منتظر اقدام';
      case 'CONFIRMED': return 'تایید نوبت';
      case 'IN_PROGRESS': return 'در اتاق درمان';
      case 'COMPLETED': return 'تکمیل شد';
      default: return 'لغو شده';
    }
  };

  // Drag simulation / Quick Shift slots by 1 hour
  const handleQuickShift = (id: string, hours: number) => {
    onModifyAppointmentTime(id, hours);
    setActiveMenuId(null);
  };

  const handleReassignDoctor = (id: string, newDocId: string) => {
    onModifyAppointmentTime(id, 0, newDocId);
    setActiveMenuId(null);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E5E4DE] shadow-xs p-4 flex flex-col h-full">
      {/* Calendar view filters & controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mb-4 pb-4 border-b border-[#E5E4DE]">
        <div></div>

        {/* Calendar View Toggle buttons */}
        <div className="flex bg-[#F2F0E9] p-1 rounded-xl w-full sm:w-auto gap-0.5">
          <button
            onClick={() => setCalendarView('resources')}
            className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${calendarView === 'resources' ? 'bg-white shadow-xs text-brand-700' : 'text-slate-500 hover:text-slate-800'}`}
          >
            برنامه پزشک و زمان‌بندی درمان 🩺
          </button>
          <button
            onClick={() => setCalendarView('day')}
            className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${calendarView === 'day' ? 'bg-white shadow-xs text-brand-700' : 'text-slate-500 hover:text-slate-800'}`}
          >
            نمای ساعتی روزانه ⏰
          </button>
          <button
            onClick={() => setCalendarView('week')}
            className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${calendarView === 'week' ? 'bg-white shadow-xs text-brand-700' : 'text-slate-500 hover:text-slate-800'}`}
          >
            پوشش هفتگی
          </button>
          <button
            onClick={() => setCalendarView('units')}
            className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${calendarView === 'units' ? 'bg-white shadow-xs text-brand-700' : 'text-slate-500 hover:text-slate-800'}`}
          >
            یونیت‌های فیزیکی 💺
          </button>
        </div>
      </div>



      {/* Resource view (Columns for specific doctors) */}
      {calendarView === 'resources' && (
        <div className="flex-1 overflow-x-auto min-w-full">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-[#E5E4DE]">
            {doctors
              .filter(d => selectedDoctorId === 'all' || d.id === selectedDoctorId)
              .map(doc => {
                const docAppts = currentFilteredAppts.filter(a => a.doctor_id === doc.id);

                return (
                  <div key={doc.id} className="pt-4 md:pt-0 md:px-3 first:pr-0">
                    {/* Column Header */}
                    <div className="flex flex-col gap-1 mb-3 bg-[#FAF9F6] p-2.5 rounded-xl border border-[#E5E4DE] text-right">
                      <div className="flex items-center gap-2 pb-0.5">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: doc.color }} />
                        <span className="font-bold text-slate-800 text-xs sm:text-sm">{doc.name}</span>
                      </div>
                      <span className="text-[10px] text-slate-500 font-semibold mr-4.5">{doc.specialty}</span>
                    </div>

                    {/* Timeline grid blocks */}
                    <div className="space-y-2.5 min-h-[380px] relative pb-8">
                      {docAppts.map(appt => {
                        const pat = patients.find(p => p.id === appt.patient_id);
                        const srv = services.find(s => s.id === appt.service_id);
                        const displayTime = `${appt.start_at.split('T')[1].substring(0, 5)} - ${appt.end_at.split('T')[1].substring(0, 5)}`;
                        const isMenuOpen = activeMenuId === appt.id;

                        return (
                          <div
                            key={appt.id}
                            className={`p-3 rounded-xl border-t-[3px] border border-[#E5E4DE] transition-all shadow-xs relative hover:-translate-y-0.5 hover:shadow-xs group ${getStatusStyle(appt.status)}`}
                          >
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-[10px] font-bold font-mono tracking-tight flex items-center gap-1 opacity-70">
                                <Clock className="w-3 h-3" />
                                {displayTime}
                              </span>
                              <span className="text-[9px] font-bold px-1.5 py-0.5 bg-white/60 border border-slate-200 rounded-md">
                                {getStatusBadge(appt.status)}
                              </span>
                            </div>

                            <h4 className="font-bold text-slate-800 text-xs sm:text-sm mb-0.5">
                              {pat ? pat.name : 'بیمار ناشناس'}
                            </h4>
                            <p className="text-[10px] text-slate-500 font-semibold mb-2">
                              {srv ? srv.title : 'خدمات عمومی'}
                            </p>

                            {appt.notes && (
                              <p className="text-[9px] text-slate-400 bg-white/40 p-1.5 rounded-md italic mb-2 truncate" title={appt.notes}>
                                یادداشت منشی: {appt.notes}
                              </p>
                            )}

                            {/* Drop & Drag Time Shifting & Context Controls */}
                            {!isPast ? (
                              <div className="flex items-center justify-between border-t border-slate-200/40 pt-2 text-[10px]">
                                <button
                                  onClick={() => setActiveMenuId(isMenuOpen ? null : appt.id)}
                                  className="p-1 hover:bg-slate-200 rounded-md text-slate-500 cursor-pointer flex items-center gap-1 font-bold"
                                >
                                  <Settings2 className="w-3 h-3" /> مدیریت نوبت
                                </button>
                                
                                <button
                                  onClick={() => onDeleteAppointment(appt.id)}
                                  className="p-1 hover:bg-rose-100 rounded-md text-rose-500 cursor-pointer"
                                  title="لغو کامل نوبت"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <div className="border-t border-slate-200/40 pt-2 text-[10px] text-slate-400 font-medium text-center">
                                نوبت گذشته (غیرقابل ویرایش)
                              </div>
                            )}

                            {/* Simulated active Action menu overlay */}
                            {isMenuOpen && (
                              <>
                                <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)} />
                                <div className="absolute top-full right-2 left-2 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg p-2.5 z-20 space-y-1.5 text-[10px]">
                                  <span className="font-semibold text-slate-500 block pb-1 border-b border-slate-150">تغییر وضعیت درمان:</span>
                                  <div className="grid grid-cols-2 gap-1 pb-2">
                                    <button
                                      onClick={() => { onUpdateAppointmentStatus(appt.id, 'CONFIRMED'); setActiveMenuId(null); }}
                                      className="py-1 px-1.5 bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100 text-right cursor-pointer"
                                    >
                                      ✓ تایید نوبت
                                    </button>
                                    <button
                                      onClick={() => { onUpdateAppointmentStatus(appt.id, 'IN_PROGRESS'); setActiveMenuId(null); }}
                                      className="py-1 px-1.5 bg-brand-50 text-brand-700 rounded-md hover:bg-brand-100 text-right cursor-pointer"
                                    >
                                      ▶ اتاق پزشک
                                    </button>
                                    <button
                                      onClick={() => { onUpdateAppointmentStatus(appt.id, 'COMPLETED'); setActiveMenuId(null); }}
                                      className="py-1 px-1.5 bg-emerald-50 text-emerald-700 rounded-md hover:bg-emerald-100 text-right cursor-pointer col-span-2"
                                    >
                                      ☺ نهایی‌سازی درمان
                                    </button>
                                  </div>

                                  <span className="font-semibold text-slate-505 block pb-1 pt-1 border-t border-slate-100">ابزار جابجایی هوشمند زمان (شبیه‌ساز درگ):</span>
                                  <div className="flex gap-1.5">
                                    <button
                                      onClick={() => handleQuickShift(appt.id, -1)}
                                      className="flex-1 py-1 bg-slate-100 hover:bg-slate-200 rounded-md text-slate-700 cursor-pointer"
                                      title="۱ ساعت زودتر"
                                    >
                                      ۱ساعت عقب‌تر
                                    </button>
                                    <button
                                      onClick={() => handleQuickShift(appt.id, 1)}
                                      className="flex-1 py-1 bg-slate-100 hover:bg-slate-200 rounded-md text-slate-700 cursor-pointer"
                                      title="۱ ساعت دیرتر"
                                    >
                                      ۱ساعت جلوتر
                                    </button>
                                  </div>

                                  <span className="font-semibold text-slate-500 block pb-1 pt-1.5 border-t border-slate-100">واگذاری به پزشک همکار:</span>
                                  <div className="grid grid-cols-2 gap-1 text-[9px]">
                                    {doctors.filter(d => d.id !== appt.doctor_id).map(d => (
                                      <button
                                        key={d.id}
                                        onClick={() => handleReassignDoctor(appt.id, d.id)}
                                        className="py-1 px-1 border border-slate-150 rounded-md hover:bg-slate-50 truncate text-slate-600 block text-right"
                                      >
                                        انتقال به {d.name.split(' ')[1]}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}

                      {docAppts.length === 0 && (
                        <div
                          onDoubleClick={() => !isSelectedDateHoliday && !isPast && onSlotDoubleClick(new Date(`${activeDateStr}T09:00:00`), doc.id)}
                          className={`h-full min-h-[300px] border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-4 transition-all text-center select-none ${isSelectedDateHoliday ? 'bg-rose-50/10 border-rose-100 text-rose-450' : isPast ? 'bg-slate-50 border-slate-100 text-slate-300' : 'bg-[#FAF9F6] border-[#E5E4DE] text-slate-400 hover:bg-[#F2F0E9]/40 cursor-pointer'}`}
                        >
                          <Clock className={`w-5 h-5 mb-2 ${isSelectedDateHoliday ? 'text-rose-300' : 'text-[#A5A29A]'}`} />
                          <span className={`text-[10px] font-bold ${isSelectedDateHoliday ? 'text-rose-600' : 'text-slate-500'}`}>
                            {isSelectedDateHoliday ? 'کلینیک تعطیل است' : 'نوبتی تعریف نشده است'}
                          </span>
                          {!isSelectedDateHoliday && !isPast && (
                            <span className="text-[9px] text-slate-400 mt-1">
                              جهت اختصاص دوبار کلیک کنید
                            </span>
                          )}
                          {isPast && !isSelectedDateHoliday && (
                            <span className="text-[9px] text-slate-400 mt-1">
                              امکان نوبت‌دهی در تاریخ گذشته وجود ندارد
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Daily grid View */}
      {calendarView === 'day' && (
        <div className="flex-1 space-y-2 mt-2">
          <div className="p-2.5 bg-[#FAF9F6] border border-[#E5E4DE] rounded-xl text-center text-xs text-slate-500 mb-2 flex items-center justify-center gap-1.5 font-bold">
            <AlertCircle className="w-4 h-4 text-brand-500" />
            نمای شبکه نوبتی روز فعال: پزشک و خدمت تخصصی را بر اساس ساعات روز پایش کنید.
          </div>
          
          <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
            {workingHours.map((hour) => {
              const hourAppts = currentFilteredAppts.filter(a => {
                const apptHour = a.start_at.split('T')[1].substring(0, 5);
                return apptHour.startsWith(hour.substring(0, 2));
              });

              return (
                <div key={hour} className="flex items-center gap-3 p-2 bg-white hover:bg-[#FAF9F6] border border-[#E5E4DE] rounded-xl transition-all">
                  <div className="w-16 text-center font-mono font-bold text-slate-400 text-xs border-l border-[#E5E4DE] shrink-0">
                    {hour}
                  </div>
                  
                  <div className="flex-1 flex flex-wrap gap-2 min-h-12 items-center">
                    {hourAppts.map(appt => {
                      const pat = patients.find(p => p.id === appt.patient_id);
                      const srv = services.find(s => s.id === appt.service_id);
                      const doc = doctors.find(d => d.id === appt.doctor_id);

                      return (
                        <div
                          key={appt.id}
                          className={`text-xs p-2 rounded-lg border flex items-center justify-between gap-4 font-semibold ${getStatusStyle(appt.status)} shadow-xs`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: doc?.color }} />
                            <span>{pat ? pat.name : 'نامشخص'}</span>
                            <span className="text-[10px] text-slate-400">({srv ? srv.title : 'خدمت'})</span>
                          </div>
                          
                          <div className="text-[10px] font-mono text-slate-500">
                            {doc ? doc.name : 'متخصص'}
                          </div>
                        </div>
                      );
                    })}

                    {hourAppts.length === 0 && (
                      <button
                        onClick={() => !isSelectedDateHoliday && !isPast && onSlotDoubleClick(new Date(`${activeDateStr}T${hour}:00`), selectedDoctorId !== 'all' ? selectedDoctorId : undefined)}
                        disabled={isSelectedDateHoliday || isPast}
                        className={`text-[10px] font-bold flex items-center gap-1.5 h-8 px-3 rounded-lg border border-dashed select-none transition-colors ${isSelectedDateHoliday ? 'bg-rose-50/10 border-rose-100 text-rose-450 cursor-not-allowed' : isPast ? 'bg-slate-50 border-slate-100 text-slate-350 cursor-not-allowed' : 'text-slate-400 hover:text-brand-600 border-slate-200 cursor-pointer'}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {isSelectedDateHoliday ? 'کلینیک تعطیل است' : isPast ? 'امکان ثبت نوبت در گذشته وجود ندارد' : `ثبت سریع نوبت برای ساعت ${hour}`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4 Physical Units / Chairs Capacity Monitoring View */}
      {calendarView === 'units' && (
        <div className="flex-1 overflow-x-auto min-w-full animate-in fade-in duration-200">
          <div className="p-3.5 bg-brand-50 border border-brand-500/20 rounded-xl mb-4 text-xs font-bold text-brand-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-brand-600 shrink-0" />
              <span>پایش ظرفیت فیزیکی ۴ یونیت فعال (خدمت‌رسانی همزمان به حداکثر ۴ بیمار)</span>
            </div>
            <span className="text-[10px] bg-white text-brand-800 px-2 py-0.5 rounded border border-brand-200 self-start sm:self-auto">
              توضیح: هر ستون نماینده یک صندلی فعال در مطب بهسا جهت استقرار دکتر، دستیار و یا بهداشت‌کار است.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-[#E5E4DE]">
            {clinicUnits.map(unit => {
              const unitAppts = appointments.filter(appt => {
                const apptDate = appt.start_at.split('T')[0];
                const matchesDate = apptDate === activeDateStr;
                return matchesDate && ((appt.unit_id === unit.id) || (!appt.unit_id && unit.id === 1));
              });

              // Sort by operational start time
              unitAppts.sort((a, b) => a.start_at.localeCompare(b.start_at));

              return (
                <div key={unit.id} className="pt-4 md:pt-0 md:px-3 first:pr-0">
                  {/* Unit Title Header Card */}
                  <div className="flex flex-col gap-1 mb-3.5 bg-[#FAF9F6] p-3 rounded-xl border border-[#E5E4DE] shadow-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-3.5 h-3.5 rounded-full flex items-center justify-center text-[10px] text-white font-extrabold" style={{ backgroundColor: unit.color }}>
                        {unit.id}
                      </span>
                      <span className="font-bold text-slate-800 text-xs sm:text-sm">{unit.name}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-semibold">{unit.specialty}</span>
                  </div>

                  {/* Operational timeline blocks for this chair */}
                  <div className="space-y-3 min-h-[400px] relative pb-8">
                    {unitAppts.map(appt => {
                      const pat = patients.find(p => p.id === appt.patient_id);
                      const srv = services.find(s => s.id === appt.service_id);
                      const displayTime = `${appt.start_at.split('T')[1].substring(0, 5)} - ${appt.end_at.split('T')[1].substring(0, 5)}`;
                      const isMenuOpen = activeMenuId === appt.id;

                      return (
                        <div
                          key={appt.id}
                          className={`p-3.5 rounded-xl border-t-[3px] border border-[#E5E4DE] transition-all shadow-xs relative hover:-translate-y-0.5 hover:shadow-xs group ${getStatusStyle(appt.status)}`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-bold font-mono tracking-tight flex items-center gap-1 opacity-75">
                              <Clock className="w-3.5 h-3.5" />
                              {displayTime}
                            </span>
                            <span className="text-[9px] font-bold px-1.5 py-0.5 bg-white/60 border border-slate-200 rounded-md">
                              {getStatusBadge(appt.status)}
                            </span>
                          </div>

                          <h4 className="font-bold text-slate-800 text-xs sm:text-sm mb-1">
                            {pat ? pat.name : 'بیمار ناشناس'}
                          </h4>
                          <p className="text-[10px] text-slate-500 font-semibold mb-2">
                            نوع خدمت: {srv ? srv.title : 'معاینه و عمومی'}
                          </p>

                          {/* Operator / treatment handler tag */}
                          <div className="mb-2.5">
                            <span className="text-[9.5px] font-bold text-brand-700 bg-brand-50 border border-brand-500/15 px-2 py-0.5 rounded-lg inline-block">
                              👤 درمانگر: {appt.operator_name || 'پزشک معالج'}
                            </span>
                          </div>

                          {appt.notes && (
                            <p className="text-[9px] text-slate-400 bg-white/50 p-2 rounded-lg italic mb-2.5 leading-relaxed truncate" title={appt.notes}>
                              یادداشت: {appt.notes}
                            </p>
                          )}

                          {/* Quick Actions at footer */}
                          {!isPast ? (
                            <div className="flex items-center justify-between border-t border-slate-200/40 pt-2 text-[10px]">
                              <button
                                onClick={() => setActiveMenuId(isMenuOpen ? null : appt.id)}
                                className="p-1 hover:bg-slate-200 rounded-md text-slate-500 cursor-pointer flex items-center gap-1 font-bold transition-all"
                              >
                                <Settings2 className="w-3 h-3" /> مدیریت وضعیت
                              </button>
                              
                              <button
                                onClick={() => onDeleteAppointment(appt.id)}
                                className="p-1 hover:bg-rose-100 rounded-md text-rose-500 cursor-pointer transition-colors"
                                title="لغو کامل نوبت"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <div className="border-t border-slate-200/40 pt-2 text-[10px] text-slate-400 font-medium text-center">
                              نوبت گذشته (غیرقابل ویرایش)
                            </div>
                          )}

                          {/* Action Menu overlay */}
                          {isMenuOpen && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)} />
                              <div className="absolute top-full right-2 left-2 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg p-2.5 z-20 space-y-2 text-[10px] text-right">
                                <span className="font-bold text-slate-500 block pb-1 border-b border-slate-100">درمانگاه بهسا:</span>
                                <div className="grid grid-cols-2 gap-1.5 pb-1">
                                  <button
                                    onClick={() => { onUpdateAppointmentStatus(appt.id, 'CONFIRMED'); setActiveMenuId(null); }}
                                    className="py-1 px-2 bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100 text-right cursor-pointer font-bold"
                                  >
                                    تایید نوبت
                                  </button>
                                  <button
                                    onClick={() => { onUpdateAppointmentStatus(appt.id, 'IN_PROGRESS'); setActiveMenuId(null); }}
                                    className="py-1 px-2 bg-brand-50 text-brand-700 rounded-md hover:bg-brand-100 text-right cursor-pointer font-bold"
                                  >
                                    نشست روی یونیت
                                  </button>
                                  <button
                                    onClick={() => { onUpdateAppointmentStatus(appt.id, 'COMPLETED'); setActiveMenuId(null); }}
                                    className="py-1 px-2 bg-emerald-50 text-emerald-700 rounded-md hover:bg-emerald-100 text-right cursor-pointer col-span-2 font-bold"
                                  >
                                    پایان درمان و ضدعفونی
                                  </button>
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      );
                    })}

                    {/* Quick booking link if empty chair */}
                    {unitAppts.length === 0 && (
                      <div
                        onDoubleClick={() => !isSelectedDateHoliday && !isPast && onSlotDoubleClick(new Date(`${activeDateStr}T10:00:00`), undefined, unit.id)}
                        className={`h-full min-h-[320px] border-2 border-dashed rounded-2xl flex flex-col items-center justify-center p-4 transition-all text-center select-none ${isSelectedDateHoliday ? 'bg-rose-50/10 border-rose-100 text-rose-450' : isPast ? 'bg-slate-50 border-slate-100 text-slate-300' : 'bg-[#FAF9F6] border-[#E5E4DE] text-slate-400 hover:bg-[#F2F0E9]/55 cursor-pointer'}`}
                      >
                        <Clock className={`w-6 h-6 mb-2.5 ${isSelectedDateHoliday ? 'text-rose-300' : 'text-[#A5A29A]'}`} />
                        <span className={`text-[11px] font-bold block ${isSelectedDateHoliday ? 'text-rose-600' : 'text-slate-600'}`}>
                          {isSelectedDateHoliday ? 'کلینیک تعطیل است' : 'یونیت خالی و آماده پذیرش'}
                        </span>
                        {!isSelectedDateHoliday && !isPast && (
                          <span className="text-[9.5px] text-slate-400 mt-1 max-w-[130px] leading-relaxed">
                            جهت تخصیص این یونیت در ساعت ۱۰ روی صندلی دوبار کلیک کنید
                          </span>
                        )}
                        {isPast && !isSelectedDateHoliday && (
                          <span className="text-[9.5px] text-slate-400 mt-1 max-w-[130px] leading-relaxed">
                            امکان پذیرش در تاریخ گذشته وجود ندارد
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Week overview coverage view */}
      {calendarView === 'week' && (
        <div className="flex-1 space-y-4">
          <div className="p-4 bg-brand-100/80 border border-brand-500/20 text-brand-700 text-xs font-bold rounded-2xl flex items-center justify-between">
            <span>مجموع نوبت‌های رزرو شده در هفته فعال کلینیک بهسا: {appointments.length} مورد فعال</span>
            <span className="text-[10px] font-mono hover:underline cursor-pointer flex items-center gap-1 font-semibold">
              <RefreshCw className="w-3 h-3" /> همگام‌سازی ابری و محلی
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
            {Array.from({ length: 6 }, (_, index) => {
              const startOfWeek = new Date(selectedDate);
              const selectedPersianWeekIndex = (startOfWeek.getDay() + 1) % 7; // 0 شنبه ... 6 جمعه
              startOfWeek.setDate(startOfWeek.getDate() - selectedPersianWeekIndex);

              const dayDate = new Date(startOfWeek);
              dayDate.setDate(startOfWeek.getDate() + index);

              const y = dayDate.getFullYear();
              const m = String(dayDate.getMonth() + 1).padStart(2, '0');
              const d = String(dayDate.getDate()).padStart(2, '0');
              const currentOffsetDateStr = `${y}-${m}-${d}`;

              const dayName = PERSIAN_WEEKDAY_BY_JS_DAY[dayDate.getDay()];
              const dayAppointmentsCount = appointments.filter(a => a.start_at.startsWith(currentOffsetDateStr)).length;

              const jalaliDateStr = toPersianDigits(formatToJalali(dayDate));

              return (
                <div 
                  key={`${dayName}-${currentOffsetDateStr}`} 
                  onClick={() => {
                    if (onSelectDate) {
                      onSelectDate(dayDate);
                    }
                    setCalendarView('day');
                  }}
                  className="bg-white border border-[#E5E4DE] rounded-2xl p-3 text-center hover:bg-[#FAF9F6] hover:border-brand-300 transition-all cursor-pointer"
                >
                  <span className="text-xs font-bold text-slate-700 block">{dayName}</span>
                  <span className="text-[10px] text-slate-500 font-semibold block mt-1 font-mono" dir="ltr">{jalaliDateStr}</span>
                  
                  <div className="mt-3.5 inline-block px-3 py-1 bg-[#FAF9F6] border border-[#E5E4DE] text-brand-700 font-bold rounded-xl font-mono text-xs shadow-xs">
                    {dayAppointmentsCount} <span className="text-[10px] font-sans">نوبت</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
