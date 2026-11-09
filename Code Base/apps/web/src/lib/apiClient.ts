/**
 * ==============================================================================
 * AcuMed FastAPI Backend Client
 * File: src/lib/apiClient.ts
 * 
 * Provides typed REST API and WebSocket integration connecting the React frontend
 * to the FastAPI production backend service (apps/api) at District Hospital Kendrapara.
 * 
 * Features:
 * - Automatic base URL configuration via VITE_API_URL
 * - Bearer token authorization header injection
 * - Resilient error handling with non-blocking offline fallbacks
 * - Live WebSocket pub/sub stream for clinical event synchronization
 * ==============================================================================
 */

export const API_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
  'http://localhost:8000/api/v1';

export const WS_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_WS_URL) ||
  'ws://localhost:8000/api/v1/ws/clinical-events';

// Active staff JWT token cache
let cachedStaffToken: string | null = null;

export function setApiStaffToken(token: string | null) {
  cachedStaffToken = token;
  if (token) {
    try {
      localStorage.setItem('acumed_api_staff_token', token);
    } catch {
      // ignore
    }
  } else {
    try {
      localStorage.removeItem('acumed_api_staff_token');
    } catch {
      // ignore
    }
  }
}

export function getApiStaffToken(): string | null {
  if (cachedStaffToken) return cachedStaffToken;
  try {
    cachedStaffToken = localStorage.getItem('acumed_api_staff_token');
  } catch {
    cachedStaffToken = null;
  }
  return cachedStaffToken;
}

/**
 * Helper: Makes typed HTTP requests with automatic Bearer token injection & auto-auth recovery
 */
async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  isRetry: boolean = false
): Promise<{ data: T | null; error: string | null; isBackendOnline: boolean }> {
  const url = `${API_BASE_URL}${endpoint}`;
  let token = getApiStaffToken();

  // If no token exists and this isn't login itself, attempt seamless default login
  if (!token && !endpoint.includes('/auth/login') && !isRetry) {
    await apiStaffLogin('D-003', '4242').catch(() => {});
    token = getApiStaffToken();
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  if (token && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (response.status === 401 && !isRetry && !endpoint.includes('/auth/login')) {
      // Re-authenticate and retry once
      setApiStaffToken(null);
      await apiStaffLogin('D-003', '4242').catch(() => {});
      return request<T>(endpoint, options, true);
    }

    if (!response.ok) {
      let errorDetail = `HTTP ${response.status} ${response.statusText}`;
      try {
        const errorJson = await response.json();
        if (errorJson.detail) errorDetail = errorJson.detail;
      } catch {
        // use default errorDetail
      }
      return { data: null, error: errorDetail, isBackendOnline: true };
    }

    const data = await response.json();
    return { data, error: null, isBackendOnline: true };
  } catch (err: any) {
    // Network failure (e.g. backend server is not running on localhost:8000)
    return {
      data: null,
      error: err?.message || 'Backend connection failed',
      isBackendOnline: false,
    };
  }
}

// ==============================================================================
// 1. Health & Server Status API
// ==============================================================================

export async function checkBackendHealth(): Promise<{ isOnline: boolean; details?: any }> {
  try {
    const rootUrl = API_BASE_URL.replace('/api/v1', '');
    const res = await fetch(`${rootUrl}/healthz`, { method: 'GET' });
    if (res.ok) {
      const json = await res.json();
      return { isOnline: json.status === 'HEALTHY', details: json };
    }
    return { isOnline: false };
  } catch {
    return { isOnline: false };
  }
}

// ==============================================================================
// 2. Staff Authentication API
// ==============================================================================

export interface StaffLoginResponse {
  access_token: string;
  token_type: string;
  role: string;
  full_name: string;
  staff_id: string;
  department: string;
  expires_in: number;
}

export async function apiStaffLogin(staffId: string, password: string) {
  const result = await request<StaffLoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ staff_id: staffId, password }),
  });

  if (result.data?.access_token) {
    setApiStaffToken(result.data.access_token);
  }
  return result;
}

export async function apiGetMyProfile() {
  return request<any>('/auth/me', { method: 'GET' });
}

// ==============================================================================
// 3. Patient Kiosk Intake Submission API
// ==============================================================================

export interface ApiIntakePayload {
  patient: {
    full_name: string;
    year_of_birth: number;
    biological_sex: string;
    phone?: string;
    preferred_language: string;
    pin_code?: string;
    abha_number?: string;
  };
  chief_complaint: string;
  complaint_title?: string;
  duration?: 'TODAY' | 'DAYS' | 'WEEKS';
  voice_transcript?: string;
  pain_score: number;
  is_proxy?: boolean;
  proxy_relationship?: string;
  is_emergency?: boolean;
  emergency_rule?: string;
}

export interface ApiIntakeResponse {
  encounter_id: string;
  patient_id: string;
  token_number: number;
  mrn: string;
  department: string;
  triage_tier: string;
  queue_position: number;
  estimated_wait_minutes: number;
  arrived_at: string;
}

export async function apiSubmitIntake(payload: ApiIntakePayload) {
  return request<ApiIntakeResponse>('/intake/submit', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ==============================================================================
// 4. Clinical Queue Management API
// ==============================================================================

export async function apiFetchDepartmentQueue(department: string = 'General Medicine') {
  return request<any[]>(`/queue?department=${encodeURIComponent(department)}`, {
    method: 'GET',
  });
}

export async function apiCallPatient(tokenNumber: number) {
  return request<any>(`/queue/call-next?token_number=${tokenNumber}`, {
    method: 'POST',
  });
}

// ==============================================================================
// 5. Nurse Vitals & Stage-2 Triage API
// ==============================================================================

export interface ApiVitalsPayload {
  spo2_percent?: number;
  systolic_bp?: number;
  diastolic_bp?: number;
  heart_rate_bpm?: number;
  resp_rate_cpm?: number;
  temp_celsius?: number;
  blood_glucose_mg_dl?: number;
  weight_kg?: number;
}

export async function apiLogVitals(encounterId: string, vitals: ApiVitalsPayload) {
  return request<any>(`/vitals/${encounterId}`, {
    method: 'POST',
    body: JSON.stringify(vitals),
  });
}

export async function apiOverrideTriage(encounterId: string, newTier: string, reason: string) {
  return request<any>(`/triage/override/${encounterId}`, {
    method: 'POST',
    body: JSON.stringify({ new_tier: newTier, reason }),
  });
}

// ==============================================================================
// 6. Doctor Cockpit & SOAP Studio API
// ==============================================================================

export async function apiGetDoctorCockpit(encounterId: string) {
  return request<any>(`/doctor/cockpit/${encounterId}`, { method: 'GET' });
}

export async function apiSaveSoapDraft(encounterId: string, soapDraft: any) {
  return request<any>(`/doctor/soap/${encounterId}`, {
    method: 'PUT',
    body: JSON.stringify(soapDraft),
  });
}

export async function apiSignSoapNote(encounterId: string, ddiOverrides: string[] = [], notes: string = '') {
  return request<any>(`/doctor/soap/${encounterId}/sign`, {
    method: 'POST',
    body: JSON.stringify({
      confirmed_ddi_overrides: ddiOverrides,
      doctor_signature_notes: notes,
    }),
  });
}

// ==============================================================================
// 7. Cryptographic Audit Ledger API (DPDP Act Compliance)
// ==============================================================================

export async function apiFetchAuditLogs(limit: number = 50, offset: number = 0) {
  return request<any[]>(`/audit/logs?limit=${limit}&offset=${offset}`, { method: 'GET' });
}

export async function apiVerifyAuditChain() {
  return request<{
    total_entries: number;
    is_valid: boolean;
    corrupted_at_id: number | null;
    head_hash: string | null;
    verified_at: string;
  }>('/audit/verify-chain', { method: 'GET' });
}

// ==============================================================================
// 8. Real-Time WebSocket Event Stream
// ==============================================================================

export function connectClinicalWebSocket(
  onEvent: (event: { type: string; payload: any; timestamp: string }) => void,
  onError?: (err: any) => void
): () => void {
  let ws: WebSocket | null = null;
  let isClosedManually = false;
  let retryTimeout: any = null;

  function initSocket() {
    if (isClosedManually) return;
    try {
      ws = new WebSocket(WS_BASE_URL);

      ws.onopen = () => {
        console.log('[FastAPI WS] Connected to live clinical events stream');
      };

      ws.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data);
          onEvent(parsed);
        } catch (e) {
          console.warn('[FastAPI WS] Could not parse message:', event.data);
        }
      };

      ws.onerror = (err) => {
        if (onError) onError(err);
      };

      ws.onclose = () => {
        if (!isClosedManually) {
          // Reconnect with 5-second backoff
          retryTimeout = setTimeout(initSocket, 5000);
        }
      };
    } catch (e) {
      if (!isClosedManually) {
        retryTimeout = setTimeout(initSocket, 5000);
      }
    }
  }

  initSocket();

  // Return cleanup teardown function
  return () => {
    isClosedManually = true;
    if (retryTimeout) clearTimeout(retryTimeout);
    if (ws) {
      ws.close();
      ws = null;
    }
  };
}
