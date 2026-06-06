/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Doctor, DentalService, Patient, Appointment, TreatmentPlan } from '../types';

export const INITIAL_DOCTORS: Doctor[] = [
  { 
    id: 'doc-1', 
    name: 'دکتر پارسا بهنیا', 
    specialty: 'جراح فک و صورت', 
    color: '#0ea5e9',
    education: [
      'دندانپزشکی عمومی – دانشگاه علوم پزشکی شهید بهشتی، ۱۳۹۵',
      'تخصص جراحی دهان، فک و صورت – دانشگاه علوم پزشکی شهید بهشتی، ۱۴۰۲',
      'دارای بورد تخصصی جراحی دهان، فک و صورت'
    ],
    academicPosition: [
      'استادیار دانشگاه',
      'عضو بنیاد ملی نخبگان',
      'دانشجوی برتر در دوره دندانپزشکی عمومی و تخصصی'
    ],
    scopeOfService: [
      'جراحی‌های پیشرفته فک، صورت و دهان',
      'درمان کیست‌ها و تومورهای خوش‌خیم ناحیه فک',
      'کاشت تخصصی انواع ایمپلنت‌های دندانی دیجیتال'
    ]
  },
  { 
    id: 'doc-2', 
    name: 'دکتر آزیتا تهرانچی', 
    specialty: 'متخصص ارتودنسی', 
    color: '#10b981',
    education: [
      'متخصص ارتودنسی',
      'فلوشیپ جراحی ارتوگناتیک'
    ],
    academicPosition: [
      'استاد تمام دانشگاه شهید بهشتی',
      'رئیس انجمن ارتودنتیست های ایران'
    ],
    scopeOfService: [
      'درمان ناهنجاری‌های دندانی و فکی با ارتودنسی',
      'جراحی ارتوگناتیک در موارد نیاز',
      'برنامه‌ریزی ارتودنسی تخصصی کودکان و بزرگسالان'
    ]
  },
  { 
    id: 'doc-3', 
    name: 'دکتر ویدا رضایانی', 
    specialty: 'متخصص پروتزهای دندانی و ایمپلنت', 
    color: '#ec4899',
    education: [
      'دکترای حرفه‌ای دندانپزشکی – دانشگاه تهران',
      'تخصص پروتزهای دندانی و ایمپلنت – دانشگاه تهران'
    ],
    academicPosition: [
      'عضو سابق هیئت علمی دانشگاه‌های تهران، شهید بهشتی و رفسنجان'
    ],
    scopeOfService: [
      'پروتز ثابت و متحرک',
      'پروتز ایمپلنت',
      'ترمیم دندان و بریج'
    ]
  },
  { 
    id: 'doc-4', 
    name: 'دکتر عماد صفری', 
    specialty: 'ترمیم، درمان ریشه و زیبایی', 
    color: '#f59e0b',
    education: [
      'متخصص ترمیم و درمان ریشه'
    ],
    academicPosition: [
      'فعال در درمان‌های زیبایی دندانپزشکی'
    ],
    scopeOfService: [
      'ترمیم دندان',
      'درمان ریشه',
      'خدمات زیبایی مانند کامپوزیت ونیر و اسکیلینگ (جرم‌گیری دندان‌ها)'
    ]
  }
];

export const INITIAL_SERVICES: DentalService[] = [
  { id: 'srv-1', title: 'جرم‌گیری و برساژ دندان', duration: 30, color: '#10b981', need_xray: false, need_cbct: false, need_blood_test: false },
  { id: 'srv-2', title: 'عصب‌کشی (درمان ریشه)', duration: 60, color: '#3b82f6', need_xray: true, need_cbct: false, need_blood_test: false },
  { id: 'srv-3', title: 'جراحی و کاشت ایمپلنت', duration: 90, color: '#8b5cf6', need_xray: true, need_cbct: true, need_blood_test: true },
  { id: 'srv-4', title: 'لمینت و کامپوزیت زیبایی', duration: 120, color: '#ec4899', need_xray: false, need_cbct: false, need_blood_test: false },
  { id: 'srv-5', title: 'معاینه و مشاوره تخصصی', duration: 15, color: '#6b7280', need_xray: false, need_cbct: false, need_blood_test: false }
];

export const INITIAL_PATIENTS: Patient[] = [
  {
    id: 'pat-1',
    name: 'امیرحسین رضوی',
    national_id: '9000000001',
    phone: '09123456789',
    age: 34,
    gender: 'MALE',
    last_visit: '1402/11/12',
    history: ['حساسیت دارویی به پنی‌سیلین', 'فشار خون کنترل‌شده'],
    medical_records: ['xray_panoramic_pat1.jpg', 'blood_test_june.pdf']
  },
  {
    id: 'pat-2',
    name: 'سارا کریمی',
    national_id: '9000000002',
    phone: '09198765432',
    age: 28,
    gender: 'FEMALE',
    last_visit: '1403/01/24',
    history: ['سابقه ارتودنسی فک بالا'],
    medical_records: ['cbct_upper_jaw_pat2.png']
  },
  {
    id: 'pat-3',
    name: 'محمدرضا سهرابی',
    national_id: '9000000003',
    phone: '09351122334',
    age: 45,
    gender: 'MALE',
    last_visit: '1402/09/05',
    history: ['دیابت نوع ۲ تحت کنترل'],
    medical_records: ['blood_test_hba1c.pdf', 'xray_implant_site.jpg']
  },
  {
    id: 'pat-4',
    name: 'رها کاظمی',
    national_id: '9000000004',
    phone: '09120001122',
    age: 31,
    gender: 'FEMALE',
    last_visit: '1403/02/10',
    history: []
  },
  {
    id: 'pat-5',
    name: 'نیکا احمدی',
    national_id: '9000000005',
    phone: '09135551234',
    age: 9,
    gender: 'FEMALE',
    last_visit: '1403/03/02',
    history: ['معاینه دوره‌ای کودکان', 'پیگیری پوسیدگی دندان شیری ۵۴'],
    medical_records: ['pediatric_checkup_report.pdf']
  }
];

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: 'appt-1',
    patient_id: 'pat-1',
    doctor_id: 'doc-1',
    service_id: 'srv-3', // Implant
    start_at: '2026-06-04T09:00:00',
    end_at: '2026-06-04T10:30:00', // 90 min
    status: 'CONFIRMED',
    notes: 'بیمار مدارک آزمایش خون را به همراه دارد.',
    created_by: 'منشی بهرامی',
    unit_id: 1,
    operator_name: 'دکتر پارسا بهنیا (جراح)'
  },
  {
    id: 'appt-sim-1',
    patient_id: 'pat-2',
    doctor_id: 'doc-3',
    service_id: 'srv-1', // Scaling
    start_at: '2026-06-04T09:30:00',
    end_at: '2026-06-04T10:15:00',
    status: 'CONFIRMED',
    notes: 'جرم‌گیری تخصصی لثه بالا و پایین.',
    created_by: 'منشی بهرامی',
    unit_id: 2,
    operator_name: 'دستیار مینا طاهری'
  },
  {
    id: 'appt-sim-2',
    patient_id: 'pat-3',
    doctor_id: 'doc-2',
    service_id: 'srv-5', // Consultation
    start_at: '2026-06-04T09:45:00',
    end_at: '2026-06-04T10:15:00',
    status: 'CONFIRMED',
    notes: 'ارتودنسی و ارزیابی قوس دندانی.',
    created_by: 'منشی بهرامی',
    unit_id: 3,
    operator_name: 'دستیار علی راد'
  },
  {
    id: 'appt-sim-3',
    patient_id: 'pat-4',
    doctor_id: 'doc-4',
    service_id: 'srv-1', // Scaling
    start_at: '2026-06-04T09:30:00',
    end_at: '2026-06-04T10:30:00',
    status: 'CONFIRMED',
    notes: 'برساژ و بهداشت‌کاری دوره‌ای.',
    created_by: 'منشی بهرامی',
    unit_id: 4,
    operator_name: 'بهداشت‌کار زهرا مرادی'
  },
  {
    id: 'appt-2',
    patient_id: 'pat-2',
    doctor_id: 'doc-2',
    service_id: 'srv-4', // Composite
    start_at: '2026-06-04T11:00:00',
    end_at: '2026-06-04T13:00:00', // 120 min
    status: 'CONFIRMED',
    notes: 'ترمیم ۸ دندان قدامی فک بالا.',
    created_by: 'منشی بهرامی',
    unit_id: 2,
    operator_name: 'دکتر علیرضا تهرانچی'
  },
  {
    id: 'appt-3',
    patient_id: 'pat-3',
    doctor_id: 'doc-4',
    service_id: 'srv-2', // Root canal
    start_at: '2026-06-04T14:30:00',
    end_at: '2026-06-04T15:30:00', // 60 min
    status: 'IN_PROGRESS',
    notes: 'درمان ریشه دندان شماره ۱۶.',
    created_by: 'منشی بهرامی',
    unit_id: 3,
    operator_name: 'دکتر مریم صفری'
  },
  {
    id: 'appt-4',
    patient_id: 'pat-4',
    doctor_id: 'doc-3',
    service_id: 'srv-1', // Scaling
    start_at: '2026-06-04T16:00:00',
    end_at: '2026-06-04T16:30:00', // 30 min
    status: 'PENDING',
    notes: 'نیاز به جرم‌گیری کامل فک بالا و پایین.',
    created_by: 'منشی بهرامی',
    unit_id: 4,
    operator_name: 'دکتر مهسا رضاییان'
  }
];

export const INITIAL_TREATMENT_PLANS: TreatmentPlan[] = [
  {
    id: 'plan-1',
    patient_id: 'pat-1',
    title: 'کاشت ایمپلنت دندان قدامی راست',
    doctor_id: 'doc-1',
    created_at: '1402/11/12',
    status: 'ACTIVE',
    estimated_cost: 350000000, // Rial
    insurance_coverage: 50000000,
    teeth_conditions: [
      { number: 11, condition: 'MISSING', notes: 'آماده عریض‌سازی لثه و کاشت ایمپلنت دندان ۱۱' },
      { number: 12, condition: 'CARIED', notes: 'پوسیدگی سطحی کلاس ۱' },
      { number: 46, condition: 'IMPLANT', notes: 'ایمپلنت کاشته شده در سال گذشته مانیتور شود' }
    ]
  },
  {
    id: 'plan-2',
    patient_id: 'pat-2',
    title: 'اصلاح طرح لبخند و کامپوزیت ونیر',
    doctor_id: 'doc-3',
    created_at: '1403/01/24',
    status: 'ACTIVE',
    estimated_cost: 480000000,
    insurance_coverage: 0,
    teeth_conditions: [
      { number: 11, condition: 'CARIED', notes: 'لعاب تراشیده شده جهت آماده‌سازی ونیر' },
      { number: 21, condition: 'CARIED', notes: 'لعاب تراشیده شده جهت آماده‌سازی ونیر' },
      { number: 12, condition: 'HEALTHY' },
      { number: 22, condition: 'HEALTHY' }
    ]
  }
];
