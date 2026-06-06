/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import {
  dateToJalali,
  jalaliToDate,
  getDaysInJalaliMonth,
  JALALI_MONTH_NAMES,
  toPersianDigits,
  checkIfHoliday
} from '../utils/jalali';

interface MiniCalendarProps {
  selectedDate: Date;
  onChange: (date: Date) => void;
  highlightedDates?: string[]; // ISO format YYYY-MM-DD
}

export const MiniCalendar: React.FC<MiniCalendarProps> = ({
  selectedDate,
  onChange,
  highlightedDates = []
}) => {
  // Initialize state with current Jalali year and month of selected Gregorian date
  const { jy: initialJy, jm: initialJm } = dateToJalali(selectedDate);
  const [currentJy, setCurrentJy] = useState<number>(initialJy);
  const [currentJm, setCurrentJm] = useState<number>(initialJm);

  // Sync state if selectedDate changes externally
  useEffect(() => {
    const { jy, jm } = dateToJalali(selectedDate);
    setCurrentJy(jy);
    setCurrentJm(jm);
  }, [selectedDate]);

  const daysInMonth = getDaysInJalaliMonth(currentJy, currentJm);

  // Calculate Persian index of weekday for 1st of the month
  // 0 = Saturday, 1 = Sunday, ..., 6 = Friday
  const getPersianWeekdayIndexForFirst = (): number => {
    const firstDate = jalaliToDate(currentJy, currentJm, 1);
    const jsDay = firstDate.getDay(); // 0: Sunday, 1: Monday, ..., 6: Saturday
    return (jsDay + 1) % 7;
  };

  const firstDayOffset = getPersianWeekdayIndexForFirst();

  const prevMonth = () => {
    if (currentJm === 1) {
      setCurrentJm(12);
      setCurrentJy(currentJy - 1);
    } else {
      setCurrentJm(currentJm - 1);
    }
  };

  const nextMonth = () => {
    if (currentJm === 12) {
      setCurrentJm(1);
      setCurrentJy(currentJy + 1);
    } else {
      setCurrentJm(currentJm + 1);
    }
  };

  const selectDay = (day: number) => {
    const date = jalaliToDate(currentJy, currentJm, day);
    onChange(date);
  };

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDayOffset }, (_, i) => i);

  const isToday = (day: number) => {
    const today = new Date();
    const { jy: tjy, jm: tjm, jd: tjd } = dateToJalali(today);
    return currentJy === tjy && currentJm === tjm && day === tjd;
  };

  const isSelected = (day: number) => {
    const { jy: sjy, jm: sjm, jd: sjd } = dateToJalali(selectedDate);
    return currentJy === sjy && currentJm === sjm && day === sjd;
  };

  const hasAppointmentOnDay = (day: number) => {
    const targetDate = jalaliToDate(currentJy, currentJm, day);
    const yearStr = targetDate.getFullYear();
    const monthStr = String(targetDate.getMonth() + 1).padStart(2, '0');
    const dayStr = String(targetDate.getDate()).padStart(2, '0');
    const lookup = `${yearStr}-${monthStr}-${dayStr}`; // format YYYY-MM-DD
    return highlightedDates.some(d => d.startsWith(lookup));
  };

  const getGregorianString = (date: Date): string => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June', 
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const year = date.getFullYear();
    const month = months[date.getMonth()];
    const day = date.getDate();
    const formattedSimple = `${year}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(day).padStart(2, '0')}`;
    return `${month} ${toPersianDigits(year)} - ${toPersianDigits(formattedSimple)}`;
  };

  const selectedHolidayInfo = checkIfHoliday(selectedDate);

  return (
    <div className="bg-white rounded-2xl p-4 border border-[#E5E4DE] shadow-xs flex flex-col gap-3">
      <div>
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={prevMonth}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-[#F2F0E9] transition-colors cursor-pointer"
            title="ماه قبل"
          >
            <ChevronRight className="w-4 h-4" /> {/* reversed for RTL */}
          </button>
          <span className="font-semibold text-slate-700 text-xs sm:text-sm flex items-center gap-1.5">
            <CalendarIcon className="w-4 h-4 text-brand-500" />
            <span>{JALALI_MONTH_NAMES[currentJm - 1]}</span>
            <span className="font-mono">{toPersianDigits(currentJy)}</span>
          </span>
          <button
            onClick={nextMonth}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-[#F2F0E9] transition-colors cursor-pointer"
            title="ماه بعد"
          >
            <ChevronLeft className="w-4 h-4" /> {/* reversed for RTL */}
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-400 mb-2">
          <span>ش</span>
          <span>ی</span>
          <span>د</span>
          <span>س</span>
          <span>چ</span>
          <span>پ</span>
          <span className="text-rose-500 font-bold">ج</span>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center font-mono">
          {emptyDays.map((_, i) => (
            <div key={`empty-${i}`} className="h-7" />
          ))}
          {daysArray.map((day) => {
            const isSel = isSelected(day);
            const isTod = isToday(day);
            const hasAppt = hasAppointmentOnDay(day);
            const dayDate = jalaliToDate(currentJy, currentJm, day);
            const holidayInfo = checkIfHoliday(dayDate);
            const isHol = holidayInfo.isHoliday;
            const holidayTitle = holidayInfo.occasion;

            let btnClass = "h-7 w-7 mx-auto flex items-center justify-center rounded-lg relative text-xs transition-all duration-200 cursor-pointer ";
            if (isSel) {
              btnClass += "bg-brand-600 text-white font-bold shadow-xs";
            } else {
              if (isTod) {
                btnClass += "border border-brand-500 font-extrabold ";
                if (isHol) {
                  btnClass += "text-rose-600 bg-rose-50/50";
                } else {
                  btnClass += "text-brand-600";
                }
              } else {
                if (isHol) {
                  btnClass += "text-rose-600 font-bold hover:bg-rose-50";
                } else {
                  btnClass += "text-slate-600 hover:bg-[#F2F0E9]";
                }
              }
            }

            return (
              <button
                key={day}
                onClick={() => selectDay(day)}
                className={btnClass}
                title={holidayTitle}
              >
                <span>{toPersianDigits(day)}</span>
                {hasAppt && !isSel && (
                  <span className="absolute bottom-1 w-1 h-1 rounded-full bg-brand-500" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-1 pt-2.5 border-t border-[#E5E4DE] text-center flex flex-col items-center justify-center gap-1.5">
        <span className="text-[11px] font-bold text-slate-500 font-mono flex items-center gap-1.5 justify-center">
          <span>{getGregorianString(selectedDate)}</span>
        </span>
        {selectedHolidayInfo.isHoliday && (
          <div className="text-[10px] text-rose-700 dark:text-rose-400 font-extrabold bg-rose-50 dark:bg-rose-950/20 border border-rose-150 dark:border-rose-900 rounded-lg px-2.5 py-1 text-center w-full shadow-xs" dir="rtl">
            🔴 تعطیل: {selectedHolidayInfo.occasion || 'تعطیلی مصوب'}
          </div>
        )}
      </div>
    </div>
  );
};
