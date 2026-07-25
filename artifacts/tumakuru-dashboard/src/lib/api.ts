/**
 * Lightweight fetch wrapper for all non-generated API calls.
 * Automatically attaches the Bearer token from localStorage.
 */

const BASE = '/api';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('access_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...init, headers });
  if (!res.ok) {
    const detail = await res.json().catch(() => ({ detail: res.statusText }));
    throw new ApiError(res.status, detail?.detail ?? res.statusText);
  }
  if (res.status === 204) return undefined as unknown as T;
  return res.json() as Promise<T>;
}

export const api = {
  get: <T>(path: string) => apiFetch<T>(path),
  post: <T>(path: string, body: unknown) =>
    apiFetch<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) =>
    apiFetch<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (path: string) => apiFetch<void>(path, { method: 'DELETE' }),
};

export { ApiError };

// ── Domain types (mirror backend schemas) ─────────────────────────────────

export interface DistrictSummary {
  taluk_count: number;
  total_area_sq_km: number | null;
  total_population: number | null;
  avg_population_density: number | null;
  avg_sex_ratio: number | null;
  urban_population: number | null;
  rural_population: number | null;
  total_schools: number;
  total_hospitals: number;
  reference_year: number | null;
}

export interface PopulationTrend {
  year: number;
  total_population: number | null;
  urban_population: number | null;
  rural_population: number | null;
}

export interface TalukDemographicRow {
  taluk_id: number;
  taluk_name: string;
  taluk_code: string;
  area_sq_km: number | null;
  year: number;
  total_population: number | null;
  male_population: number | null;
  female_population: number | null;
  urban_population: number | null;
  rural_population: number | null;
  sex_ratio: number | null;
  population_density: number | null;
}

export interface UrbanRuralSplit {
  taluk_name: string;
  urban: number;
  rural: number;
}

export interface EducationOverview {
  total_schools: number;
  total_students: number | null;
  total_teachers: number | null;
  avg_literacy_rate: number | null;
  avg_dropout_rate: number | null;
  avg_enrollment_ratio: number | null;
  government_schools: number;
  private_schools: number;
  aided_schools: number;
}

export interface AgricultureOverview {
  total_crops: number;
  total_production_records: number;
  total_area_hectares: number | null;
  total_production_tonnes: number | null;
  avg_yield_kg_per_ha: number | null;
  food_grain_crops: number;
  cash_crops: number;
  horticulture_crops: number;
}
