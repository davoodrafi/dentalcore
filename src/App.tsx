/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  INITIAL_DOCTORS, 
  INITIAL_SERVICES, 
  INITIAL_PATIENTS, 
  INITIAL_APPOINTMENTS, 
  INITIAL_TREATMENT_PLANS 
} from './data/mockData';
import { 
  User, Doctor, DentalService, Patient, Appointment, TreatmentPlan, ToothCondition, Role 
} from './types';
import { MiniCalendar } from './components/MiniCalendar';
import { DoctorFilter } from './components/DoctorFilter';
import { PatientSidebar } from './components/PatientSidebar';
import { AppointmentDialog } from './components/AppointmentDialog';
import { AppointmentCalendar } from './components/AppointmentCalendar';
import { 
  ShieldAlert, LogOut, Key, Check, BookOpen, Layers, Users, Users2, Stethoscope, RefreshCw, Send, Star, FileSymlink, Sparkles, User as UserIcon, Clock, Settings, TrendingUp
} from 'lucide-react';
import { EquipmentPanel } from './components/EquipmentPanel';
import { PersonnelPanel } from './components/PersonnelPanel';
import { DoctorsPanel } from './components/DoctorsPanel';
import { ContentPanel } from './components/ContentPanel';
import { FinancialPanel } from './components/FinancialPanel';
import { SettingsPanel } from './components/SettingsPanel';
import { toPersianDigits, checkIfHoliday, dateToJalali, JALALI_MONTH_NAMES, isDateBeforeToday, ensureHolidayDataInitialized } from './utils/jalali';
import { bootstrapBackendState, fetchBackendState, updateBackendStateKey, type BackendState } from './services/backendState';

type AppTab = 'appointments' | 'equipment' | 'personnel' | 'doctors' | 'content' | 'financial' | 'settings';

const STORAGE_KEYS = {
  theme: 'behsa_theme',
  user: 'behsa_user',
  appointments: 'behsa_appts',
  plans: 'behsa_plans',
  chart: 'behsa_chart_conditions',
  doctors: 'behsa_doctors',
  patients: 'behsa_patients',
  selectedDoctor: 'behsa_selected_doctor',
} as const;

const STORAGE_TO_BACKEND_KEY: Partial<Record<string, keyof BackendState>> = {
  [STORAGE_KEYS.doctors]: 'doctors',
  [STORAGE_KEYS.patients]: 'patients',
  [STORAGE_KEYS.appointments]: 'appointments',
  [STORAGE_KEYS.plans]: 'treatmentPlans',
  [STORAGE_KEYS.chart]: 'patientsToothConditions',
};

const ROLE_ALLOWED_TABS: Record<Role, AppTab[]> = {
  ADMIN: ['appointments', 'equipment', 'personnel', 'doctors', 'content', 'financial', 'settings'],
  SECRETARY: ['appointments'],
  DOCTOR: ['appointments'],
  CONTENT_MANAGER: ['content'],
  ACCOUNTANT: ['financial'],
};

const SENSITIVE_SESSION_KEYS = new Set<string>([STORAGE_KEYS.user, STORAGE_KEYS.plans, STORAGE_KEYS.chart]);

const PERSIAN_WEEKDAYS = [
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنج‌شنبه',
  'جمعه',
  'شنبه'
];

export default function App() {
  // Theme & Layout state
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    return (localStorage.getItem(STORAGE_KEYS.theme) as 'dark' | 'light') || 'dark';
  });

  const [activeTab, setActiveTab] = useState<AppTab>('appointments');

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem(STORAGE_KEYS.theme, nextTheme);
  };

  const getJalaliFullString = (date: Date) => {
    const { jy, jm, jd } = dateToJalali(date);
    const dayName = PERSIAN_WEEKDAYS[date.getDay()];
    const monthName = JALALI_MONTH_NAMES[jm - 1];
    return `${dayName} ${toPersianDigits(jd)} ${monthName} ${toPersianDigits(jy)}`;
  };

  // Authentication & Security state
  const [currentUser, setCurrentUser] = useState<{ id: string, name: string, username: string, role: Role } | null>(null);
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  
  // Data State Mirroring Local Database Storage
  const [doctors, setDoctors] = useState<Doctor[]>(INITIAL_DOCTORS);
  const [services, setServices] = useState<DentalService[]>(INITIAL_SERVICES);
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    return INITIAL_APPOINTMENTS.filter(appt => !checkIfHoliday(new Date(appt.start_at)).isHoliday);
  });
  const [treatmentPlans, setTreatmentPlans] = useState<TreatmentPlan[]>(INITIAL_TREATMENT_PLANS);
  
  // Interactive UI coordinates
  const [selectedDate, setSelectedDate] = useState<Date>(new Date('2026-06-04T09:00:00'));
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | 'all'>(() => {
    return (sessionStorage.getItem(STORAGE_KEYS.selectedDoctor) as string | 'all') || 'all';
  });
  const [activePatientId, setActivePatientId] = useState<string>('pat-1');
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [prefilledBookingDate, setPrefilledBookingDate] = useState<Date | undefined>(undefined);
  const [prefilledBookingDoc, setPrefilledBookingDoc] = useState<string | undefined>(undefined);
  const [prefilledBookingUnit, setPrefilledBookingUnit] = useState<number | undefined>(undefined);
  const [syncStatus, setSyncStatus] = useState<'IDLE' | 'SYNCING' | 'SUCCESS'>('SUCCESS');
  const [backendConnected, setBackendConnected] = useState(false);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  useEffect(() => {
    ensureHolidayDataInitialized();
  }, []);

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEYS.selectedDoctor, selectedDoctorId);
  }, [selectedDoctorId]);

  const canAccessTab = (tab: AppTab) => {
    if (!currentUser) return false;
    return ROLE_ALLOWED_TABS[currentUser.role].includes(tab);
  };

  const getAccessibleTabs = (): AppTab[] => {
    if (!currentUser) return ['appointments'];
    return ROLE_ALLOWED_TABS[currentUser.role];
  };

  const currentAccessibleTabs = getAccessibleTabs();

  useEffect(() => {
    if (!currentUser) return;
    if (!canAccessTab(activeTab)) {
      setActiveTab(currentAccessibleTabs[0]);
    }
  }, [currentUser, activeTab]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Mapped Dental Chart per Patient State
  const [patientsToothConditions, setPatientsToothConditions] = useState<Record<string, ToothCondition[]>>({
    'pat-1': [
      { number: 11, condition: 'MISSING', notes: 'ایمپلنت در جریان' },
      { number: 12, condition: 'CARIED', notes: 'نیاز به تراش سطحی' },
      { number: 46, condition: 'IMPLANT' }
    ],
    'pat-2': [
      { number: 11, condition: 'CARIED', notes: 'کامپوزیت طرح لبخند' },
      { number: 21, condition: 'CARIED' }
    ],
    'pat-3': [
      { number: 16, condition: 'ROOT_CANAL', notes: 'تحت درمان عصب‌کشی مکرر' }
    ],
    'pat-4': [],
    'pat-5': [
      { number: 54, condition: 'CARIED', notes: 'پوسیدگی سطح اکلوزال دندان شیری' },
      { number: 74, condition: 'CROWN', notes: 'استیل کراون کودکان' }
    ]
  });

  // Load from LocalStorage
  useEffect(() => {
    try {
      const storedUser = sessionStorage.getItem(STORAGE_KEYS.user);
      if (storedUser) {
        setCurrentUser(JSON.parse(storedUser));
      }
      const storedAppts = localStorage.getItem(STORAGE_KEYS.appointments);
      if (storedAppts) {
        const parsedAppts: Appointment[] = JSON.parse(storedAppts);
        setAppointments(parsedAppts.filter(appt => !checkIfHoliday(new Date(appt.start_at)).isHoliday));
      } else {
        const filtered = INITIAL_APPOINTMENTS.filter(appt => !checkIfHoliday(new Date(appt.start_at)).isHoliday);
        localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify(filtered));
      }

      const storedPlans = sessionStorage.getItem(STORAGE_KEYS.plans);
      if (storedPlans) setTreatmentPlans(JSON.parse(storedPlans));

      const storedChart = sessionStorage.getItem(STORAGE_KEYS.chart);
      if (storedChart) {
        const parsedChart = JSON.parse(storedChart) as Record<string, ToothCondition[]>;
        const mergedChart: Record<string, ToothCondition[]> = {
          ...patientsToothConditions,
          ...parsedChart,
        };
        setPatientsToothConditions(mergedChart);
        sessionStorage.setItem(STORAGE_KEYS.chart, JSON.stringify(mergedChart));
      }

      const storedDocs = localStorage.getItem(STORAGE_KEYS.doctors);
      if (storedDocs) {
        const parsed: Doctor[] = JSON.parse(storedDocs);
        const needsUpgrade = parsed.some(d => {
          if (!d.education || d.name.includes('  ')) {
            return true;
          }

          const baseline = INITIAL_DOCTORS.find(base => base.id === d.id);
          if (baseline) {
            return d.name !== baseline.name || d.specialty !== baseline.specialty;
          }

          return false;
        });
        if (needsUpgrade) {
          const upgraded = INITIAL_DOCTORS.map(orig => {
            const current = parsed.find(d => d.id === orig.id);
            return current ? { ...current, ...orig } : orig;
          });
          setDoctors(upgraded);
          localStorage.setItem(STORAGE_KEYS.doctors, JSON.stringify(upgraded));
        } else {
          setDoctors(parsed);
        }
      } else {
        localStorage.setItem(STORAGE_KEYS.doctors, JSON.stringify(INITIAL_DOCTORS));
      }

      const storedPatients = localStorage.getItem(STORAGE_KEYS.patients);
      if (storedPatients) {
        const parsedPatients = JSON.parse(storedPatients) as Patient[];
        const mergedPatients = [
          ...parsedPatients,
          ...INITIAL_PATIENTS.filter(def => !parsedPatients.some(stored => stored.id === def.id)),
        ];
        setPatients(mergedPatients);
        localStorage.setItem(STORAGE_KEYS.patients, JSON.stringify(mergedPatients));
      } else {
        localStorage.setItem(STORAGE_KEYS.patients, JSON.stringify(INITIAL_PATIENTS));
      }
    } catch (e) {
      console.warn("Storage recovery skipped.", e);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const hydrateFromBackend = async () => {
      try {
        const stateFromApi = await fetchBackendState();
        const fallbackBootstrapState: BackendState = {
          doctors,
          services,
          patients,
          appointments,
          treatmentPlans,
          patientsToothConditions,
        };

        const backendState = stateFromApi || (await bootstrapBackendState(fallbackBootstrapState));
        if (cancelled) return;

        setDoctors(backendState.doctors);
        setServices(backendState.services);
        setPatients(backendState.patients);
        setAppointments(backendState.appointments);
        setTreatmentPlans(backendState.treatmentPlans);
        setPatientsToothConditions(backendState.patientsToothConditions);

        setBackendConnected(true);
        setSyncStatus('SUCCESS');
      } catch {
        if (!cancelled) {
          setBackendConnected(false);
        }
      }
    };

    hydrateFromBackend();

    return () => {
      cancelled = true;
    };
  }, []);

  // Save changes to simulate persistent database
  const saveToStorage = (key: string, data: any) => {
    try {
      const storage = SENSITIVE_SESSION_KEYS.has(key) ? sessionStorage : localStorage;
      storage.setItem(key, JSON.stringify(data));

      const backendKey = STORAGE_TO_BACKEND_KEY[key];
      if (backendConnected && backendKey) {
        setSyncStatus('SYNCING');
        updateBackendStateKey(backendKey, data)
          .then(() => setSyncStatus('SUCCESS'))
          .catch(() => {
            setBackendConnected(false);
            setSyncStatus('IDLE');
          });
      }
    } catch (e) {
      console.error("Storage save failed.", e);
    }
  };

  const formatLocalDateTime = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  };

  const hasAppointmentConflict = (candidate: {
    start_at: string;
    end_at: string;
    doctor_id: string;
    unit_id?: number;
  }, ignoreAppointmentId?: string) => {
    const candidateStart = new Date(candidate.start_at);
    const candidateEnd = new Date(candidate.end_at);

    return appointments.some(existing => {
      if (ignoreAppointmentId && existing.id === ignoreAppointmentId) {
        return false;
      }

      const existingStart = new Date(existing.start_at);
      const existingEnd = new Date(existing.end_at);
      const timeOverlap = candidateStart < existingEnd && candidateEnd > existingStart;
      if (!timeOverlap) {
        return false;
      }

      const doctorConflict = existing.doctor_id === candidate.doctor_id;
      const unitConflict = candidate.unit_id !== undefined && existing.unit_id === candidate.unit_id;
      return doctorConflict || unitConflict;
    });
  };

  const inferRoleFromUsername = (username: string): Role => {
    const lowered = username.toLowerCase();
    if (lowered.includes('admin')) return 'ADMIN';
    if (lowered.includes('doctor')) return 'DOCTOR';
    if (lowered.includes('content') || lowered.includes('seo')) return 'CONTENT_MANAGER';
    if (lowered.includes('account') || lowered.includes('finance')) return 'ACCOUNTANT';
    return 'SECRETARY';
  };

  const inferDisplayNameByRole = (role: Role): string => {
    if (role === 'ADMIN') return 'دکتر امیر پارسا (مدیر کلینیک بهسا)';
    if (role === 'DOCTOR') return 'دکتر پارسا بهنیا (جراح معالج)';
    if (role === 'CONTENT_MANAGER') return 'مهندس کمالی (مدیر محتوا)';
    if (role === 'ACCOUNTANT') return 'آقای صالحی (امور مالی)';
    return 'خانم بهرامی (منشی درمانگاه بهسا)';
  };

  const canManageAppointments = currentUser?.role === 'ADMIN' || currentUser?.role === 'SECRETARY' || currentUser?.role === 'DOCTOR';
  const canManageDoctors = currentUser?.role === 'ADMIN';

  // Login handler
  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername || !loginPassword) {
      setLoginError('نام کاربری و کلمه عبور باید وارد شود.');
      return;
    }

    if (loginPassword.length < 8) {
      setLoginError('کلمه عبور باید حداقل ۸ کاراکتر باشد.');
      return;
    }

    const role = inferRoleFromUsername(loginUsername);
    const userData = {
      id: `usr-${role.toLowerCase()}`,
      name: inferDisplayNameByRole(role),
      username: loginUsername,
      role,
    };

    setCurrentUser(userData);
    sessionStorage.setItem(STORAGE_KEYS.user, JSON.stringify(userData));
    setLoginError('');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    sessionStorage.removeItem(STORAGE_KEYS.user);
  };

  // Appointment operations
  const handleAddAppointment = (data: {
    patient_id: string;
    doctor_id: string;
    service_id: string;
    start_at: string;
    end_at: string;
    notes?: string;
    unit_id?: number;
    operator_name?: string;
  }) => {
    if (!canManageAppointments) {
      alert('شما دسترسی ثبت نوبت را ندارید.');
      return;
    }

    if (checkIfHoliday(new Date(data.start_at)).isHoliday) {
      alert("امکان ثبت نوبت در روزهای تعطیل وجود ندارد!");
      return;
    }

    if (isDateBeforeToday(new Date(data.start_at))) {
      alert("امکان ثبت نوبت جدید در تاریخ گذشته وجود ندارد!");
      return;
    }

    if (new Date(data.end_at) <= new Date(data.start_at)) {
      alert('ساعت پایان نوبت باید بعد از زمان شروع باشد.');
      return;
    }

    if (hasAppointmentConflict(data)) {
      alert('برای این بازه زمانی، تداخل پزشک یا یونیت وجود دارد.');
      return;
    }

    const newAppt: Appointment = {
      id: `appt-${Date.now()}`,
      ...data,
      status: 'CONFIRMED',
      created_by: currentUser?.name || 'منشی نوبت‌دهی'
    };

    const updated = [...appointments, newAppt];
    setAppointments(updated);
    saveToStorage(STORAGE_KEYS.appointments, updated);

    // If booking was on a different client, mark live cloud sync animation!
    setSyncStatus('SYNCING');
    setTimeout(() => setSyncStatus('SUCCESS'), 1000);
  };

  const handleUpdateAppointmentStatus = (id: string, status: Appointment['status']) => {
    if (!canManageAppointments) {
      alert('شما دسترسی ویرایش وضعیت نوبت را ندارید.');
      return;
    }
    const appt = appointments.find(a => a.id === id);
    if (appt && isDateBeforeToday(new Date(appt.start_at))) {
      alert("امکان ویرایش نوبت‌های گذشته وجود ندارد!");
      return;
    }
    const updated = appointments.map(a => a.id === id ? { ...a, status } : a);
    setAppointments(updated);
    saveToStorage(STORAGE_KEYS.appointments, updated);
  };

  const handleDeleteAppointment = (id: string) => {
    if (!canManageAppointments) {
      alert('شما دسترسی حذف نوبت را ندارید.');
      return;
    }
    const appt = appointments.find(a => a.id === id);
    if (appt && isDateBeforeToday(new Date(appt.start_at))) {
      alert("امکان لغو یا حذف نوبت‌های گذشته وجود ندارد!");
      return;
    }
    const updated = appointments.filter(a => a.id !== id);
    setAppointments(updated);
    saveToStorage(STORAGE_KEYS.appointments, updated);
  };

  // Drag and drop / time shifting simulation
  const handleModifyAppointmentTime = (id: string, hoursShift: number, newDocId?: string) => {
    if (!canManageAppointments) {
      alert('شما دسترسی تغییر زمان نوبت را ندارید.');
      return;
    }
    const appt = appointments.find(a => a.id === id);
    if (appt && isDateBeforeToday(new Date(appt.start_at))) {
      alert("امکان تغییر ساعت یا پزشک نوبت‌های گذشته وجود ندارد!");
      return;
    }
    const updated = appointments.map(a => {
      if (a.id === id) {
        let startObj = new Date(a.start_at);
        let endObj = new Date(a.end_at);
        
        if (hoursShift !== 0) {
          startObj.setHours(startObj.getHours() + hoursShift);
          endObj.setHours(endObj.getHours() + hoursShift);
        }

        const nextCandidate = {
          ...a,
          start_at: formatLocalDateTime(startObj),
          end_at: formatLocalDateTime(endObj),
          doctor_id: newDocId || a.doctor_id,
        };

        if (hasAppointmentConflict(nextCandidate, id)) {
          alert('تغییر زمان/پزشک باعث تداخل نوبت می‌شود.');
          return a;
        }

        return {
          ...nextCandidate,
        };
      }
      return a;
    });

    setAppointments(updated);
    saveToStorage(STORAGE_KEYS.appointments, updated);
    
    // Simulate real-time sync with local SQLite server
    setSyncStatus('SYNCING');
    setTimeout(() => setSyncStatus('SUCCESS'), 800);
  };

  // Treatment Plan actions
  const handleAddTreatmentPlan = (planData: Omit<TreatmentPlan, 'id' | 'created_at'>) => {
    if (!canManageAppointments) {
      alert('شما دسترسی ایجاد طرح درمان را ندارید.');
      return;
    }
    const newPlan: TreatmentPlan = {
      id: `plan-${Date.now()}`,
      created_at: '۱۴۰۳/۰۳/۱۴',
      ...planData
    };

    const updated = [...treatmentPlans, newPlan];
    setTreatmentPlans(updated);
    saveToStorage(STORAGE_KEYS.plans, updated);
  };

  const handleUpdateTreatmentPlanStatus = (id: string, status: TreatmentPlan['status']) => {
    if (!canManageAppointments) {
      alert('شما دسترسی ویرایش طرح درمان را ندارید.');
      return;
    }
    const updated = treatmentPlans.map(p => p.id === id ? { ...p, status } : p);
    setTreatmentPlans(updated);
    saveToStorage(STORAGE_KEYS.plans, updated);
  };

  const handleDeleteTreatmentPlan = (id: string) => {
    if (!canManageAppointments) {
      alert('شما دسترسی حذف طرح درمان را ندارید.');
      return;
    }
    const updated = treatmentPlans.filter(p => p.id !== id);
    setTreatmentPlans(updated);
    saveToStorage(STORAGE_KEYS.plans, updated);
  };

  // Tooth interactive modifications inside Dental Chart
  const handleToothUpdate = (pId: string, number: number, condition: ToothCondition['condition']) => {
    if (!canManageAppointments) {
      alert('شما دسترسی ویرایش دنتال چارت را ندارید.');
      return;
    }
    const currentConditions = patientsToothConditions[pId] || [];
    const exists = currentConditions.some(c => c.number === number);
    
    let updatedConditions: ToothCondition[];
    if (exists) {
      if (condition === 'HEALTHY') {
        updatedConditions = currentConditions.filter(c => c.number !== number);
      } else {
        updatedConditions = currentConditions.map(c => c.number === number ? { ...c, condition } : c);
      }
    } else {
      updatedConditions = [...currentConditions, { number, condition }];
    }

    const updatedChart = {
      ...patientsToothConditions,
      [pId]: updatedConditions
    };

    setPatientsToothConditions(updatedChart);
    saveToStorage(STORAGE_KEYS.chart, updatedChart);
  };

  const handleAddPatientHistory = (patientId: string, historyItem: string) => {
    if (!canManageAppointments) {
      alert('شما دسترسی ثبت سابقه بیمار را ندارید.');
      return;
    }

    const cleanText = historyItem.trim();
    if (!cleanText) return;

    setPatients((prev) => {
      const updatedPatients = prev.map((patient) => {
        if (patient.id !== patientId) return patient;
        const nextHistory = [...(patient.history || []), cleanText];
        return {
          ...patient,
          history: nextHistory,
        };
      });
      saveToStorage(STORAGE_KEYS.patients, updatedPatients);
      return updatedPatients;
    });
  };

  const activePatientToothConditions = patientsToothConditions[activePatientId] || [];

  return (
    <div className={`${theme} min-h-screen bg-[#FAF9F6] dark:bg-[#0F2C59] text-[#1F2418] dark:text-[#F1F5F9] flex flex-col font-sans selection:bg-brand-500/10 select-none antialiased`}>
      {/* 1. STUNNING LOGIN & OTP FORM SIMULATION */}
      {!currentUser && (
        <div className="flex-1 flex items-center justify-center p-4 bg-[#F2F0E9] relative overflow-hidden">
          {/* Decorative surgery dental background grids */}
          <div className="absolute inset-0 bg-radial-at-t from-brand-500/10 via-[#FAF9F6] to-[#FAF9F6] pointer-events-none" />
          
          <div className="bg-white rounded-3xl w-full max-w-md border border-[#E5E4DE] shadow-xl p-6 md:p-8 relative z-10">
            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center mx-auto mb-4 border border-brand-500/20">
                <Sparkles className="w-8 h-8 animate-pulse text-brand-500" />
              </div>
              <h2 className="font-bold text-slate-800 text-lg md:text-xl">سامانه دندانپزشکی DentalCore بهسا</h2>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">بستر یکپارچه مدیریت درمانگاه، دنتال چارت و فایلهای پزشکی</p>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">شناسه کاربری (Username):</label>
                  <input
                    type="text"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    dir="ltr"
                    className="w-full text-sm h-11 px-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 font-bold tracking-wide"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">کلمه عبور (Password):</label>
                  <input
                    type="password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    dir="ltr"
                    autoComplete="current-password"
                    className="w-full text-sm h-11 px-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/20 font-mono tracking-widest"
                  />
                </div>

                {loginError && (
                  <p className="text-[11px] text-rose-500 font-bold bg-rose-50 p-2.5 rounded-lg border border-rose-100">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full h-11 cursor-pointer bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold text-sm transition-colors shadow-md"
                >
                  ورود ایمن به سامانه
                </button>
              </form>
          </div>
        </div>
      )}

      {/* 2. LIVE CLINIC WORKSPACE DASHBOARD */}
      {currentUser && (
        <div className="flex-1 flex flex-col">
          {/* Sticky Header Bar */}
          <header className="bg-[#0F2C59] dark:bg-[#0F2C59] border-b border-[#0D264C] dark:border-[#1B4072] px-4 py-3 sticky top-0 z-30 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-11 h-9 rounded-xl bg-[#64CCC5] text-[#0F2C59] flex items-center justify-center font-bold text-xs shadow-xs px-2 select-none">
                بهسا 🩹
              </div>
              <div>
                <h1 className="font-extrabold text-white text-sm sm:text-base tracking-tight select-none">
                   کلینیک تخصصی دندانپزشکی بهسا
                </h1>
              </div>
            </div>

            {/* Interactive cloud sync status indicators */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Elegant Solar Date Badge */}
              <div className="flex items-center gap-2 bg-[#133C75] dark:bg-[#0D2245] border border-[#1B4B8F] dark:border-[#1B4072] px-3.5 py-1.5 rounded-xl text-white font-extrabold select-none text-xs shadow-xs">
                <span>{getJalaliFullString(selectedDate)}</span>
              </div>

              {/* Stylish live digital clock in Seven-Segment style */}
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-950 px-3 py-1.5 rounded-xl shadow-inner transition-all select-none">
                <span className="text-emerald-500 animate-pulse text-xs">🕒</span>
                <span className="text-sm font-bold font-digital text-emerald-400 tracking-widest flex items-center gap-[1px]" dir="ltr" style={{ textShadow: '0 0 5px rgba(52, 211, 153, 0.6)' }}>
                  <span>{String(currentTime.getHours()).padStart(2, '0')}</span>
                  <span className="text-emerald-400 animate-pulse select-none">:</span>
                  <span>{String(currentTime.getMinutes()).padStart(2, '0')}</span>
                </span>
              </div>

              {/* Theme Toggle Button */}
              <button
                onClick={toggleTheme}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-[#1B4B8F] dark:border-[#1B4072] bg-[#133C75] dark:bg-[#0D2245] text-xs font-bold rounded-xl cursor-pointer transition-all text-[#F7F8F9] hover:bg-[#1B4B8F] hover:text-white"
                title="تغییر پوسته"
              >
                <span>{theme === 'dark' ? '☀️' : '🌙'}</span>
              </button>

              {/* Management/Appointment Tab Fast Switcher Button */}
              {currentAccessibleTabs.length > 1 && activeTab === 'appointments' ? (
                <button
                  onClick={() => setActiveTab(currentAccessibleTabs.find(tab => tab !== 'appointments') || 'appointments')}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#64CCC5] hover:bg-[#51BDB6] dark:bg-brand-600 dark:hover:bg-brand-700 text-[#0F2C59] dark:text-white border border-[#64CCC5] dark:border-brand-500 font-extrabold rounded-xl cursor-pointer transition-all text-xs shadow-md animate-pulse"
                  title="ورود به پنل مدیریت"
                >
                  <span>⚙️ پنل مدیریت کلینیک</span>
                </button>
              ) : currentAccessibleTabs.length > 1 ? (
                <button
                  onClick={() => setActiveTab('appointments')}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#64CCC5] hover:bg-[#51BDB6] dark:bg-brand-600 dark:hover:bg-brand-700 text-[#0F2C59] dark:text-white border border-[#64CCC5] dark:border-brand-500 font-extrabold rounded-xl cursor-pointer transition-all text-xs shadow-md"
                  title="بازگشت به نوبت‌دهی"
                >
                  <span>📅 تقویم نوبت‌دهی</span>
                </button>
              ) : null}

              <div className="flex items-center gap-2 bg-[#133C75] dark:bg-[#0D2245] border border-[#1B4B8F] dark:border-[#1B4072] px-3.5 py-1.5 rounded-xl text-white font-mono">
                <span className="text-xs">👤</span>
                <div className="flex flex-col text-right font-sans">
                  <span className="text-[10px] font-bold leading-none text-white">{currentUser.name}</span>
                  <span className="text-[9px] text-sky-200/80 leading-none mt-1 font-semibold">سمت صنف: {currentUser.role}</span>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="p-2 border border-[#1B4B8F] dark:border-[#1B4072] bg-[#133C75] dark:bg-[#0D2245] hover:bg-[#1E4D8C] text-sky-100 hover:text-white rounded-xl cursor-pointer transition-colors"
                title="خروج ایمن"
              >
                <LogOut className="w-4 h-4 text-white" />
              </button>
            </div>
          </header>

          {/* Master Split View with Admin Sidebar */}
          <main className="flex-1 max-w-7xl w-full mx-auto p-4 flex flex-col lg:flex-row gap-5">
            
            {/* RIGHT SIDEBAR: Site Administration Navigation (Only shown in Management panel) */}
            {activeTab !== 'appointments' && currentAccessibleTabs.includes(activeTab) && (
              <aside className="w-full lg:w-64 bg-white dark:bg-[#0D2245] border border-[#E5E4DE] dark:border-[#1B4072] rounded-3xl p-4.5 flex flex-col gap-1.5 shrink-0 self-start shadow-xs" dir="rtl">
                <div className="px-2 pb-3 mb-2 border-b border-slate-100 dark:border-indigo-950/80">
                  <span className="text-[10px] font-extrabold text-brand-600 dark:text-sky-300 block uppercase tracking-wider">کنترل‌پنل مدیریت کلینیک بهسا</span>
                  <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 block mt-1.5 font-mono">ERP Portal System 12</span>
                </div>
                
                <nav className="space-y-1">
                  {[
                    { id: 'appointments', label: 'نوبت‌دهی کلینیک 📅', icon: Clock },
                    { id: 'equipment', label: 'تجهیزات کلینیک 🩹', icon: Layers },
                    { id: 'personnel', label: 'مدیریت پرسنل 👥', icon: Users2 },
                    { id: 'doctors', label: 'پزشکان معالج 🩺', icon: Stethoscope },
                    { id: 'content', label: 'تایید محتوای سایت ✍️', icon: BookOpen },
                    { id: 'financial', label: 'امور خلاق مالی 📈', icon: TrendingUp },
                    { id: 'settings', label: 'تنظیمات سامانه ⚙️', icon: Settings }
                  ].filter(tab => currentAccessibleTabs.includes(tab.id as AppTab)).map(tab => {
                    const IconComp = tab.icon;
                    const isActive = activeTab === (tab.id as AppTab);
                    return (
                      <button
                        key={tab.id}
                        onClick={() => {
                          setActiveTab(tab.id as AppTab);
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer text-right
                          ${isActive 
                            ? 'bg-[#133F7D] dark:bg-brand-600 text-white shadow-md font-extrabold scale-[1.02]' 
                            : 'text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:text-[#133F7D]'
                          }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <IconComp className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-350'}`} />
                          <span>{tab.label}</span>
                        </div>
                        {isActive && <span className="text-[9px] bg-[#64CCC5] text-[#0F2C59] font-mono px-1.5 py-0.5 rounded-md font-bold">فعال</span>}
                      </button>
                    );
                  })}
                </nav>
              </aside>
            )}

            {/* LEFT CONTENT CONTAINER */}
            <div className="flex-1 min-w-0">
              {activeTab === 'appointments' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4" dir="rtl">
                  {/* LEFT RAIL: Mini Widgets (Span 3) */}
                  <section className="lg:col-span-3 space-y-4">
                    {/* Mini Calendar navigation */}
                    <MiniCalendar
                      selectedDate={selectedDate}
                      onChange={(date) => {
                        setSelectedDate(date);
                      }}
                      highlightedDates={appointments.map(a => a.start_at.substring(0, 10))}
                    />

                    {/* Doctor dropdown filter to free up calendar space */}
                    <div className="bg-white p-3 rounded-2xl border border-[#E5E4DE] shadow-xs">
                      <DoctorFilter
                        doctors={doctors}
                        selectedDoctorId={selectedDoctorId}
                        onSelect={(id) => setSelectedDoctorId(id)}
                      />
                    </div>

                    {/* Patient Selector Widget */}
                    <div className="bg-white p-3.5 rounded-2xl border border-[#E5E4DE] space-y-2">
                      <div className="space-y-1.5">
                        {(() => {
                          const selYear = selectedDate.getFullYear();
                          const selMonth = String(selectedDate.getMonth() + 1).padStart(2, '0');
                          const selDay = String(selectedDate.getDate()).padStart(2, '0');
                          const targetStr = `${selYear}-${selMonth}-${selDay}`;
                          
                          const filteredPatients = patients.filter(p => 
                            appointments.some(appt => {
                              const apptDate = appt.start_at.split('T')[0];
                              return appt.patient_id === p.id && apptDate === targetStr;
                            })
                          );

                          if (filteredPatients.length === 0) {
                            return (
                              <div className="text-center py-4 px-2 text-[10px] text-slate-400 bg-slate-50 border border-dashed border-slate-200 rounded-xl font-medium">
                                بیماری با نوبت فعال در این تاریخ وجود ندارد
                              </div>
                            );
                          }

                          return filteredPatients.map(p => {
                            const isActive = p.id === activePatientId;
                            return (
                              <button
                                key={p.id}
                                onClick={() => setActivePatientId(p.id)}
                                className={`w-full text-right p-2 rounded-xl border text-xs flex items-center justify-between transition-all cursor-pointer
                                  ${isActive ? 'bg-brand-100/80 border-brand-500/30 text-brand-700 font-bold' : 'bg-slate-50 border-[#E5E4DE] hover:bg-[#F2F0E9]/50 text-slate-800 font-semibold'}
                                `}
                              >
                                <span>{p.name}</span>
                                <span className="text-[9px] text-slate-500 font-mono">سن: {p.age}</span>
                              </button>
                            );
                          });
                        })()}
                      </div>
                    </div>
                  </section>

                  {/* DEVIZ CENTER: Appointment Calendar (Span 6) */}
                  <section className="lg:col-span-6 space-y-4">
                    <AppointmentCalendar
                      appointments={appointments}
                      patients={patients}
                      doctors={doctors}
                      services={services}
                      selectedDate={selectedDate}
                      selectedDoctorId={selectedDoctorId}
                      onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
                      onDeleteAppointment={handleDeleteAppointment}
                      onModifyAppointmentTime={handleModifyAppointmentTime}
                      onSlotDoubleClick={(date, docId, unitId) => {
                        if (checkIfHoliday(date).isHoliday) return;
                        setPrefilledBookingDate(date);
                        setPrefilledBookingDoc(docId);
                        setPrefilledBookingUnit(unitId);
                        setIsBookingOpen(true);
                      }}
                      onSelectDate={(date) => setSelectedDate(date)}
                    />
                  </section>

                  {/* RIGHT PANEL: Patient Sidebar details (Span 3) */}
                  <section className="lg:col-span-3 space-y-4">
                    <PatientSidebar
                      patients={patients}
                      activePatientId={activePatientId}
                      onSelectPatient={(id) => setActivePatientId(id)}
                      onAddHistory={handleAddPatientHistory}
                      doctors={doctors}
                      treatmentPlans={treatmentPlans}
                      onAddTreatmentPlan={handleAddTreatmentPlan}
                      onUpdateTreatmentPlanStatus={handleUpdateTreatmentPlanStatus}
                      onDeleteTreatmentPlan={handleDeleteTreatmentPlan}
                      onUpdateToothCondition={handleToothUpdate}
                      activeToothConditions={activePatientToothConditions}
                    />
                  </section>
                </div>
              )}

              {activeTab === 'equipment' && canAccessTab('equipment') && <EquipmentPanel />}
              {activeTab === 'personnel' && canAccessTab('personnel') && <PersonnelPanel />}
              {activeTab === 'doctors' && canAccessTab('doctors') && (
                <DoctorsPanel
                  doctors={doctors}
                  onUpdateDoctors={(updatedDoctors) => {
                    if (!canManageDoctors) {
                      alert('فقط مدیر سیستم مجاز به مدیریت پزشکان است.');
                      return;
                    }
                    setDoctors(updatedDoctors);
                    saveToStorage(STORAGE_KEYS.doctors, updatedDoctors);
                  }}
                />
              )}
              {activeTab === 'content' && canAccessTab('content') && <ContentPanel />}
              {activeTab === 'financial' && canAccessTab('financial') && <FinancialPanel />}
              {activeTab === 'settings' && canAccessTab('settings') && <SettingsPanel />}
            </div>

          </main>

          {/* Dialog Modal instantiation */}
          <AppointmentDialog
            isOpen={isBookingOpen}
            onClose={() => {
              setIsBookingOpen(false);
              setPrefilledBookingUnit(undefined);
            }}
            onSubmit={handleAddAppointment}
            patients={patients}
            doctors={doctors}
            services={services}
            initialDate={prefilledBookingDate}
            initialDoctorId={prefilledBookingDoc}
            initialUnitId={prefilledBookingUnit}
          />

          {/* Footer branding */}
          <footer className="bg-white border-t border-slate-100 py-3 text-center text-[10px] text-slate-400 mt-auto">
            <span>حقوق مادی و معنوی متعلق به کلینیک دندانپزشکی تخصصی بهسا می‌باشد © 1405 — توسعه یافته تحت پکیج DentalCore</span>
          </footer>
        </div>
      )}
    </div>
  );
}
