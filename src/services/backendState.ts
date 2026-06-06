import type { Appointment, DentalService, Doctor, Patient, ToothCondition, TreatmentPlan } from '../types';

export type BackendState = {
  doctors: Doctor[];
  services: DentalService[];
  patients: Patient[];
  appointments: Appointment[];
  treatmentPlans: TreatmentPlan[];
  patientsToothConditions: Record<string, ToothCondition[]>;
};

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export async function fetchBackendState(): Promise<BackendState | null> {
  const response = await fetch(`${API_BASE_URL}/state`);
  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch backend state: ${response.status}`);
  }

  const payload = await response.json();
  return payload.state as BackendState;
}

export async function bootstrapBackendState(state: BackendState): Promise<BackendState> {
  const response = await fetch(`${API_BASE_URL}/state/bootstrap`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ state }),
  });

  if (!response.ok) {
    throw new Error(`Failed to bootstrap backend state: ${response.status}`);
  }

  const payload = await response.json();
  return payload.state as BackendState;
}

export async function updateBackendStateKey<K extends keyof BackendState>(key: K, value: BackendState[K]) {
  const response = await fetch(`${API_BASE_URL}/state/${key}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ value }),
  });

  if (!response.ok) {
    throw new Error(`Failed to update backend key ${String(key)}: ${response.status}`);
  }

  return response.json();
}
