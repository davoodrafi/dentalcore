/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Pure-JS algorithm for Jalali/Gregorian conversions.
// Adapted from standard astronomical algorithms.

export const JALALI_MONTH_NAMES = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند'
];

/**
 * Checks if a Jalali year is a leap year.
 */
export function isJalaliLeapYear(jy: number): boolean {
  return (((jy - (jy > 0 ? 474 : 473)) % 2820) + 474 + 38) * 31 % 128 < 31;
}

/**
 * Returns number of days in a Jalali month.
 */
export function getDaysInJalaliMonth(jy: number, jm: number): number {
  if (jm >= 1 && jm <= 6) return 31;
  if (jm >= 7 && jm <= 11) return 30;
  if (jm === 12) {
    return isJalaliLeapYear(jy) ? 30 : 29;
  }
  return 30;
}

/**
 * Converts Gregorian date to Jalali
 */
export function gregorianToJalali(gy: number, gm: number, gd: number) {
  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 335];
  const gy2 = (gm > 2) ? (gy + 1) : gy;
  let days = 355666 + (365 * gy) + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) + gd + g_d_m[gm - 1];
  let jy = -1595 + (33 * Math.floor(days / 12053));
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  const jm = (days < 186) ? (1 + Math.floor(days / 31)) : (7 + Math.floor((days - 186) / 30));
  const jd = 1 + ((days < 186) ? (days % 31) : ((days - 186) % 30));
  return { jy, jm, jd };
}

/**
 * Converts Jalali date to Gregorian
 */
export function jalaliToGregorian(jy: number, jm: number, jd: number) {
  const jyShifted = jy + 1595;
  let days = -355668 + (365 * jyShifted) + Math.floor(jyShifted / 33) * 8 + Math.floor(((jyShifted % 33) + 3) / 4) + jd + ((jm < 7) ? ((jm - 1) * 31) : (((jm - 7) * 30) + 186));
  let gy = 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) {
    days--;
    gy += 100 * Math.floor(days / 36524);
    days %= 36524;
    if (days >= 365) days++;
  }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    gy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  let gd = days + 1;
  const sal_a = [0, 31, ((gy % 4 === 0 && gy % 100 !== 0) || (gy % 400 === 0)) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 0;
  for (let i = 1; i <= 12; i++) {
    if (gd <= sal_a[i]) {
      gm = i;
      break;
    }
    gd -= sal_a[i];
  }
  return { gy, gm, gd };
}

/**
 * Parses Date object to Jalali
 */
export function dateToJalali(date: Date) {
  return gregorianToJalali(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

/**
 * Converts Jalali year, month, day to a standard JS Date
 */
export function jalaliToDate(jy: number, jm: number, jd: number): Date {
  const { gy, gm, gd } = jalaliToGregorian(jy, jm, jd);
  return new Date(gy, gm - 1, gd);
}

/**
 * Formats a Gregorian Date to Jalali string like "1405/03/14"
 */
export function formatToJalali(date: Date): string {
  const { jy, jm, jd } = dateToJalali(date);
  const mm = String(jm).padStart(2, '0');
  const dd = String(jd).padStart(2, '0');
  return `${jy}/${mm}/${dd}`;
}

/**
 * Standard Jalali English numbers to Persian digits helper
 */
export function toPersianDigits(str: string | number): string {
  const id = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return String(str).replace(/[0-9]/g, function (w) {
    return id[+w];
  });
}

export const DEFAULT_OFFICIAL_HOLIDAYS = [
  // 1400
  { id: 'h-00-01', date: '1400/01/01', occasion: 'نوروز (آغاز سال نو)', type: 'OFFICIAL' },
  { id: 'h-00-02', date: '1400/01/02', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-00-03', date: '1400/01/03', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-00-04', date: '1400/01/04', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-00-12', date: '1400/01/12', occasion: 'روز جمهوری اسلامی ایران', type: 'OFFICIAL' },
  { id: 'h-00-13', date: '1400/01/13', occasion: 'روز طبیعت (سیزده به در)', type: 'OFFICIAL' },
  { id: 'h-00-14', date: '1400/03/14', occasion: 'رحلت حضرت امام خمینی (ره)', type: 'OFFICIAL' },
  { id: 'h-00-15', date: '1400/03/15', occasion: 'قیام خونین ۱۵ خرداد', type: 'OFFICIAL' },
  { id: 'h-00-22', date: '1400/11/22', occasion: 'سالروز پیروزی انقلاب اسلامی', type: 'OFFICIAL' },
  { id: 'h-00-29', date: '1400/12/29', occasion: 'روز ملی شدن صنعت نفت ایران', type: 'OFFICIAL' },

  // 1401
  { id: 'h-01-01', date: '1401/01/01', occasion: 'نوروز (آغاز سال نو)', type: 'OFFICIAL' },
  { id: 'h-01-02', date: '1401/01/02', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-01-03', date: '1401/01/03', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-01-04', date: '1401/01/04', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-01-12', date: '1401/01/12', occasion: 'روز جمهوری اسلامی ایران', type: 'OFFICIAL' },
  { id: 'h-01-13', date: '1401/01/13', occasion: 'روز طبیعت (سیزده به در)', type: 'OFFICIAL' },
  { id: 'h-01-14', date: '1401/03/14', occasion: 'رحلت حضرت امام خمینی (ره)', type: 'OFFICIAL' },
  { id: 'h-01-15', date: '1401/03/15', occasion: 'قیام خونین ۱۵ خرداد', type: 'OFFICIAL' },
  { id: 'h-01-22', date: '1401/11/22', occasion: 'سالروز پیروزی انقلاب اسلامی', type: 'OFFICIAL' },
  { id: 'h-01-29', date: '1401/12/29', occasion: 'روز ملی شدن صنعت نفت ایران', type: 'OFFICIAL' },

  // 1402
  { id: 'h-02-01', date: '1402/01/01', occasion: 'نوروز (آغاز سال نو)', type: 'OFFICIAL' },
  { id: 'h-02-02', date: '1402/01/02', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-02-03', date: '1402/01/03', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-02-04', date: '1402/01/04', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-02-12', date: '1402/01/12', occasion: 'روز جمهوری اسلامی ایران', type: 'OFFICIAL' },
  { id: 'h-02-13', date: '1402/01/13', occasion: 'روز طبیعت (سیزده به در)', type: 'OFFICIAL' },
  { id: 'h-02-14', date: '1402/03/14', occasion: 'رحلت حضرت امام خمینی (ره)', type: 'OFFICIAL' },
  { id: 'h-02-15', date: '1402/03/15', occasion: 'قیام خونین ۱۵ خرداد', type: 'OFFICIAL' },
  { id: 'h-02-22', date: '1402/11/22', occasion: 'سالروز پیروزی انقلاب اسلامی', type: 'OFFICIAL' },
  { id: 'h-02-29', date: '1402/12/29', occasion: 'روز ملی شدن صنعت نفت ایران', type: 'OFFICIAL' },

  // 1403
  { id: 'h-03-01', date: '1403/01/01', occasion: 'نوروز (آغاز سال نو)', type: 'OFFICIAL' },
  { id: 'h-03-02', date: '1403/01/02', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-03-03', date: '1403/01/03', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-03-04', date: '1403/01/04', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-03-12', date: '1403/01/12', occasion: 'روز جمهوری اسلامی ایران', type: 'OFFICIAL' },
  { id: 'h-03-13', date: '1403/01/13', occasion: 'روز طبیعت (سیزده به در)', type: 'OFFICIAL' },
  { id: 'h-03-14', date: '1403/03/14', occasion: 'رحلت حضرت امام خمینی (ره)', type: 'OFFICIAL' },
  { id: 'h-03-15', date: '1403/03/15', occasion: 'قیام خونین ۱۵ خرداد', type: 'OFFICIAL' },
  { id: 'h-03-22', date: '1403/11/22', occasion: 'سالروز پیروزی انقلاب اسلامی', type: 'OFFICIAL' },
  { id: 'h-03-29', date: '1403/12/29', occasion: 'روز ملی شدن صنعت نفت ایران', type: 'OFFICIAL' },

  // 1404
  { id: 'h-04-01', date: '1404/01/01', occasion: 'نوروز (آغاز سال نو)', type: 'OFFICIAL' },
  { id: 'h-04-02', date: '1404/01/02', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-04-03', date: '1404/01/03', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-04-04', date: '1404/01/04', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-04-12', date: '1404/01/12', occasion: 'روز جمهوری اسلامی ایران', type: 'OFFICIAL' },
  { id: 'h-04-13', date: '1404/01/13', occasion: 'روز طبیعت (سیزده به در)', type: 'OFFICIAL' },
  { id: 'h-04-14', date: '1404/03/14', occasion: 'رحلت حضرت امام خمینی (ره)', type: 'OFFICIAL' },
  { id: 'h-04-15', date: '1404/03/15', occasion: 'قیام خونین ۱۵ خرداد', type: 'OFFICIAL' },
  { id: 'h-04-22', date: '1404/11/22', occasion: 'سالروز پیروزی انقلاب اسلامی', type: 'OFFICIAL' },
  { id: 'h-04-29', date: '1404/12/29', occasion: 'روز ملی شدن صنعت نفت ایران', type: 'OFFICIAL' },

  // 1405
  { id: 'h-05-01', date: '1405/01/01', occasion: 'نوروز (آغاز سال نو)', type: 'OFFICIAL' },
  { id: 'h-05-02', date: '1405/01/02', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-05-03', date: '1405/01/03', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-05-04', date: '1405/01/04', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-05-12', date: '1405/01/12', occasion: 'روز جمهوری اسلامی ایران', type: 'OFFICIAL' },
  { id: 'h-05-13', date: '1405/01/13', occasion: 'روز طبیعت (سیزده به در)', type: 'OFFICIAL' },
  { id: 'h-05-18', date: '1405/01/18', occasion: 'تاسوعای حسینی', type: 'OFFICIAL' },
  { id: 'h-05-19', date: '1405/01/19', occasion: 'عاشورای حسینی', type: 'OFFICIAL' },
  { id: 'h-05-10', date: '1405/02/10', occasion: 'شهادت امام جعفر صادق (ع)', type: 'OFFICIAL' },
  { id: 'h-05-14', date: '1405/03/14', occasion: 'رحلت حضرت امام خمینی (ره)', type: 'OFFICIAL' },
  { id: 'h-05-15', date: '1405/03/15', occasion: 'قیام خونین ۱۵ خرداد', type: 'OFFICIAL' },
  { id: 'h-05-15b', date: '1405/04/15', occasion: 'عید سعید غدیر خم', type: 'OFFICIAL' },
  { id: 'h-05-06', date: '1405/05/01', occasion: 'میلاد حضرت رسول اکرم (ص)', type: 'OFFICIAL' },
  { id: 'h-05-10b', date: '1405/06/10', occasion: 'اربعین حسینی', type: 'OFFICIAL' },
  { id: 'h-05-18b', date: '1405/06/18', occasion: 'رحلت حضرت رسول اکرم (ص)', type: 'OFFICIAL' },
  { id: 'h-05-20', date: '1405/06/20', occasion: 'شهادت امام رضا (ع)', type: 'OFFICIAL' },
  { id: 'h-05-04b', date: '1405/07/04', occasion: 'شهادت امام حسن عسکری (ع)', type: 'OFFICIAL' },
  { id: 'h-05-13b', date: '1405/07/13', occasion: 'میلاد پیامبر و امام صادق (ع)', type: 'OFFICIAL' },
  { id: 'h-05-21', date: '1405/08/21', occasion: 'شهادت حضرت فاطمه زهرا (س)', type: 'OFFICIAL' },
  { id: 'h-05-25', date: '1405/09/25', occasion: 'ولادت حضرت امیرالمومنین علی (ع)', type: 'OFFICIAL' },
  { id: 'h-05-09', date: '1405/10/09', occasion: 'مبعث حضرت رسول اکرم (ص)', type: 'OFFICIAL' },
  { id: 'h-05-26', date: '1405/10/26', occasion: 'ولادت حضرت قائم عجل‌الله (ع)', type: 'OFFICIAL' },
  { id: 'h-05-22', date: '1405/11/22', occasion: 'سالروز پیروزی انقلاب اسلامی', type: 'OFFICIAL' },
  { id: 'h-05-12b', date: '1405/12/12', occasion: 'عید سعید فطر', type: 'OFFICIAL' },
  { id: 'h-05-13c', date: '1405/12/13', occasion: 'تعطیل به مناسبت عید سعید فطر', type: 'OFFICIAL' },
  { id: 'h-05-29', date: '1405/12/29', occasion: 'روز ملی شدن صنعت نفت ایران', type: 'OFFICIAL' },

  // 1406
  { id: 'h-06-01', date: '1406/01/01', occasion: 'نوروز (آغاز سال نو)', type: 'OFFICIAL' },
  { id: 'h-06-02', date: '1406/01/02', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-06-03', date: '1406/01/03', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-06-04', date: '1406/01/04', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-06-12', date: '1406/01/12', occasion: 'روز جمهوری اسلامی ایران', type: 'OFFICIAL' },
  { id: 'h-06-13', date: '1406/01/13', occasion: 'روز طبیعت (سیزده به در)', type: 'OFFICIAL' },
  { id: 'h-06-29', date: '1406/01/29', occasion: 'شهادت حضرت امیرالمومنین علی (ع)', type: 'OFFICIAL' },
  { id: 'h-06-11b', date: '1406/02/11', occasion: 'عید سعید فطر', type: 'OFFICIAL' },
  { id: 'h-06-12b', date: '1406/02/12', occasion: 'تعطیل به مناسبت عید سعید فطر', type: 'OFFICIAL' },
  { id: 'h-06-14', date: '1406/03/14', occasion: 'رحلت حضرت امام خمینی (ره)', type: 'OFFICIAL' },
  { id: 'h-06-15', date: '1406/03/15', occasion: 'قیام خونین ۱۵ خرداد', type: 'OFFICIAL' },
  { id: 'h-06-31', date: '1406/03/31', occasion: 'عید سعید غدیر خم', type: 'OFFICIAL' },
  { id: 'h-06-29b', date: '1406/05/29', occasion: 'رحلت حضرت رسول اکرم (ص)', type: 'OFFICIAL' },
  { id: 'h-06-31b', date: '1406/05/31', occasion: 'شهادت حضرت امام رضا (ع)', type: 'OFFICIAL' },
  { id: 'h-06-28', date: '1406/07/28', occasion: 'میلاد حضرت رسول اکرم (ص)', type: 'OFFICIAL' },
  { id: 'h-06-10', date: '1406/09/10', occasion: 'شهادت حضرت فاطمه زهرا (س)', type: 'OFFICIAL' },
  { id: 'h-06-22', date: '1406/11/22', occasion: 'سالروز پیروزی انقلاب اسلامی', type: 'OFFICIAL' },
  { id: 'h-06-29c', date: '1406/12/29', occasion: 'روز ملی شدن صنعت نفت ایران', type: 'OFFICIAL' },

  // 1407 onwards (predictable list of solar holidays)
  { id: 'h-07-01', date: '1407/01/01', occasion: 'نوروز (آغاز سال نو)', type: 'OFFICIAL' },
  { id: 'h-07-02', date: '1407/01/02', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-07-03', date: '1407/01/03', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-07-04', date: '1407/01/04', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-07-12', date: '1407/01/12', occasion: 'روز جمهوری اسلامی ایران', type: 'OFFICIAL' },
  { id: 'h-07-13', date: '1407/01/13', occasion: 'روز طبیعت (سیزده به در)', type: 'OFFICIAL' },
  { id: 'h-07-14', date: '1407/03/14', occasion: 'رحلت حضرت امام خمینی (ره)', type: 'OFFICIAL' },
  { id: 'h-07-15', date: '1407/03/15', occasion: 'قیام خونین ۱۵ خرداد', type: 'OFFICIAL' },
  { id: 'h-07-22', date: '1407/11/22', occasion: 'سالروز پیروزی انقلاب اسلامی', type: 'OFFICIAL' },
  { id: 'h-07-29', date: '1407/12/29', occasion: 'روز ملی شدن صنعت نفت ایران', type: 'OFFICIAL' },

  // 1408
  { id: 'h-08-01', date: '1408/01/01', occasion: 'نوروز (آغاز سال نو)', type: 'OFFICIAL' },
  { id: 'h-08-02', date: '1408/01/02', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-08-03', date: '1408/01/03', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-08-04', date: '1408/01/04', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-08-12', date: '1408/01/12', occasion: 'روز جمهوری اسلامی ایران', type: 'OFFICIAL' },
  { id: 'h-08-13', date: '1408/01/13', occasion: 'روز طبیعت (سیزده به در)', type: 'OFFICIAL' },
  { id: 'h-08-14', date: '1408/03/14', occasion: 'رحلت حضرت امام خمینی (ره)', type: 'OFFICIAL' },
  { id: 'h-08-15', date: '1408/03/15', occasion: 'قیام خونین ۱۵ خرداد', type: 'OFFICIAL' },
  { id: 'h-08-22', date: '1408/11/22', occasion: 'سالروز پیروزی انقلاب اسلامی', type: 'OFFICIAL' },
  { id: 'h-08-29', date: '1408/12/29', occasion: 'روز ملی شدن صنعت نفت ایران', type: 'OFFICIAL' },

  // 1409
  { id: 'h-09-01', date: '1409/01/01', occasion: 'نوروز (آغاز سال نو)', type: 'OFFICIAL' },
  { id: 'h-09-02', date: '1409/01/02', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-09-03', date: '1409/01/03', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-09-04', date: '1409/01/04', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-09-12', date: '1409/01/12', occasion: 'روز جمهوری اسلامی ایران', type: 'OFFICIAL' },
  { id: 'h-09-13', date: '1409/01/13', occasion: 'روز طبیعت (سیزده به در)', type: 'OFFICIAL' },
  { id: 'h-09-14', date: '1409/03/14', occasion: 'رحلت حضرت امام خمینی (ره)', type: 'OFFICIAL' },
  { id: 'h-09-15', date: '1409/03/15', occasion: 'قیام خونین ۱۵ خرداد', type: 'OFFICIAL' },
  { id: 'h-09-22', date: '1409/11/22', occasion: 'سالروز پیروزی انقلاب اسلامی', type: 'OFFICIAL' },
  { id: 'h-09-29', date: '1409/12/29', occasion: 'روز ملی شدن صنعت نفت ایران', type: 'OFFICIAL' },

  // 1410
  { id: 'h-10-01', date: '1410/01/01', occasion: 'نوروز (آغاز سال نو)', type: 'OFFICIAL' },
  { id: 'h-10-02', date: '1410/01/02', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-10-03', date: '1410/01/03', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-10-04', date: '1410/01/04', occasion: 'جشن نوروز', type: 'OFFICIAL' },
  { id: 'h-10-12', date: '1410/01/12', occasion: 'روز جمهوری اسلامی ایران', type: 'OFFICIAL' },
  { id: 'h-10-13', date: '1410/01/13', occasion: 'روز طبیعت (سیزده به در)', type: 'OFFICIAL' },
  { id: 'h-10-14', date: '1410/03/14', occasion: 'رحلت حضرت امام خمینی (ره)', type: 'OFFICIAL' },
  { id: 'h-10-15', date: '1410/03/15', occasion: 'قیام خونین ۱۵ خرداد', type: 'OFFICIAL' },
  { id: 'h-10-22', date: '1410/11/22', occasion: 'سالروز پیروزی انقلاب اسلامی', type: 'OFFICIAL' },
  { id: 'h-10-29', date: '1410/12/29', occasion: 'روز ملی شدن صنعت نفت ایران', type: 'OFFICIAL' }
];

const HOLIDAYS_STORAGE_KEY = 'behsa_holidays';
const JALALI_DATE_REGEX = /^\d{4}\/\d{2}\/\d{2}$/;
let holidayCache: typeof DEFAULT_OFFICIAL_HOLIDAYS | null = null;

type HolidayLike = {
  id?: string;
  date?: string;
  occasion?: string;
  type?: 'OFFICIAL' | 'CLINIC';
};

const sanitizeOccasionText = (occasion: string): string => {
  return occasion
    .replace(/\s?\((تعطیل\s)?قمری\)|\s?-\s?(تعطیل\s)?قمری|\s?مظهر اقتدار ملی/g, '')
    .trim();
};

const isValidHolidayDate = (date: string): boolean => {
  if (!JALALI_DATE_REGEX.test(date)) return false;
  const [jyStr, jmStr, jdStr] = date.split('/');
  const jy = Number(jyStr);
  const jm = Number(jmStr);
  const jd = Number(jdStr);
  if (!Number.isInteger(jy) || !Number.isInteger(jm) || !Number.isInteger(jd)) return false;
  if (jm < 1 || jm > 12) return false;
  return jd >= 1 && jd <= getDaysInJalaliMonth(jy, jm);
};

const normalizeHolidayList = (raw: unknown): { holidays: typeof DEFAULT_OFFICIAL_HOLIDAYS; changed: boolean } => {
  if (!Array.isArray(raw)) {
    return { holidays: DEFAULT_OFFICIAL_HOLIDAYS, changed: true };
  }

  let changed = false;
  const sanitized = raw
    .filter((item): item is HolidayLike => !!item && typeof item === 'object')
    .map((item, index) => {
      const date = typeof item.date === 'string' ? item.date.trim() : '';
      if (!isValidHolidayDate(date)) {
        changed = true;
        return null;
      }

      const originalOccasion = typeof item.occasion === 'string' ? item.occasion : '';
      const cleanedOccasion = sanitizeOccasionText(originalOccasion);
      if (cleanedOccasion !== originalOccasion) {
        changed = true;
      }

      const type = item.type === 'CLINIC' ? 'CLINIC' : 'OFFICIAL';
      if (item.type !== type) {
        changed = true;
      }

      return {
        id: typeof item.id === 'string' ? item.id : `h-user-${index}`,
        date,
        occasion: cleanedOccasion || 'تعطیلی مصوب',
        type,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const hasPastYears = sanitized.some(item => item.date.startsWith('1400/'));
  if (!hasPastYears) {
    const pastHolidays = DEFAULT_OFFICIAL_HOLIDAYS.filter(item => {
      const yearStr = item.date.split('/')[0];
      return ['1400', '1401', '1402', '1403', '1404'].includes(yearStr);
    });
    sanitized.unshift(...pastHolidays);
    changed = true;
  }

  return {
    holidays: sanitized.length > 0 ? sanitized : DEFAULT_OFFICIAL_HOLIDAYS,
    changed,
  };
};

export function ensureHolidayDataInitialized() {
  if (holidayCache) {
    return holidayCache;
  }

  try {
    const saved = localStorage.getItem(HOLIDAYS_STORAGE_KEY);
    if (!saved) {
      localStorage.setItem(HOLIDAYS_STORAGE_KEY, JSON.stringify(DEFAULT_OFFICIAL_HOLIDAYS));
      holidayCache = DEFAULT_OFFICIAL_HOLIDAYS;
      return holidayCache;
    }

    const parsed = JSON.parse(saved);
    const normalized = normalizeHolidayList(parsed);
    if (normalized.changed) {
      localStorage.setItem(HOLIDAYS_STORAGE_KEY, JSON.stringify(normalized.holidays));
    }
    holidayCache = normalized.holidays;
    return holidayCache;
  } catch {
    holidayCache = DEFAULT_OFFICIAL_HOLIDAYS;
    return holidayCache;
  }
}

/**
 * Checks if a given Gregorian Date is a Jalali holiday (Friday or official national holiday)
 */
export function checkIfHoliday(date: Date): { isHoliday: boolean; occasion?: string } {
  const { jy, jm, jd } = dateToJalali(date);
  const jsDay = date.getDay();
  const weekdayIndex = (jsDay + 1) % 7;

  // Friday is index 6
  if (weekdayIndex === 6) {
    return { isHoliday: true, occasion: 'جمعه' };
  }

  const jalaliStr = `${jy}/${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')}`;

  try {
    const holidays = holidayCache || ensureHolidayDataInitialized();

    const match = holidays.find(h => h.date === jalaliStr);
    if (match) {
      return { isHoliday: true, occasion: match.occasion };
    }
  } catch {
    // Silently fallback to static rules below.
  }

  // Fallback to standard Solar National holidays if localStorage reading fails completely
  if (jm === 1 && jd === 1) return { isHoliday: true, occasion: 'نوروز (آغاز سال نو)' };
  if (jm === 1 && [2, 3, 4].includes(jd)) return { isHoliday: true, occasion: 'جشن نوروز' };
  if (jm === 1 && jd === 12) return { isHoliday: true, occasion: 'روز جمهوری اسلامی' };
  if (jm === 1 && jd === 13) return { isHoliday: true, occasion: 'روز طبیعت (سیزده بدر)' };
  if (jm === 3 && jd === 14) return { isHoliday: true, occasion: 'رحلت حضرت امام خمینی' };
  if (jm === 3 && [14, 15].includes(jd)) return { isHoliday: true, occasion: 'قیام ۱۵ خرداد' };
  if (jm === 11 && jd === 22) return { isHoliday: true, occasion: 'پیروزی انقلاب اسلامی' };
  if (jm === 12 && jd === 29) return { isHoliday: true, occasion: 'ملی شدن صنعت نفت' };

  return { isHoliday: false };
}

/**
 * Checks if a given Date is before today's calendar date (regardless of time).
 */
export function isDateBeforeToday(date: Date): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const compare = new Date(date);
  compare.setHours(0, 0, 0, 0);
  
  return compare < today;
}
