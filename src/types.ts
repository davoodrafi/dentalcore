/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Role = 'ADMIN' | 'SECRETARY' | 'DOCTOR' | 'CONTENT_MANAGER' | 'ACCOUNTANT';

export interface User {
  id: string;
  name: string;
  username: string;
  role: Role;
  avatar?: string;
  phone: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  avatar?: string;
  color: string;
  education?: string[];
  academicPosition?: string[];
  scopeOfService?: string[];
}

export interface DentalService {
  id: string;
  title: string;
  duration: number; // in minutes
  color: string;
  need_xray: boolean;
  need_cbct: boolean;
  need_blood_test: boolean;
}

export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELED';

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  service_id: string;
  start_at: string; // ISO String or minutes from start of day, let's use readable times
  end_at: string;
  status: AppointmentStatus;
  notes?: string;
  created_by: string;
  unit_id?: number; // 1 to 4 representing the 4 physical clinic chairs (units)
  operator_name?: string; // name of practitioner, e.g. doctor, assistant, hygienist
}

export interface Patient {
  id: string;
  name: string;
  national_id: string;
  phone: string;
  age: number;
  gender: 'MALE' | 'FEMALE';
  last_visit?: string;
  history?: string[];
  medical_records?: string[]; // list of attachment URLs or filenames
}

export interface ToothCondition {
  number: number;
  condition: 'HEALTHY' | 'CARIED' | 'MISSING' | 'ROOT_CANAL' | 'CROWN' | 'IMPLANT';
  notes?: string;
}

export interface OfficialHoliday {
  id: string;
  date: string; // "1405/01/01" format
  occasion: string;
  type: 'OFFICIAL' | 'CLINIC';
}

export interface TreatmentPlan {
  id: string;
  patient_id: string;
  title: string;
  doctor_id: string;
  created_at: string;
  status: 'ACTIVE' | 'COMPLETED' | 'SUSPENDED';
  teeth_conditions: ToothCondition[];
  estimated_cost: number;
  insurance_coverage: number;
}
