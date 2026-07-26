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
  patch: <T>(path: string, body?: unknown) =>
    apiFetch<T>(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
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
  taluk_id: number; taluk_name: string; taluk_code: string;
  area_sq_km: number | null; year: number;
  total_population: number | null; male_population: number | null;
  female_population: number | null; urban_population: number | null;
  rural_population: number | null; sex_ratio: number | null;
  population_density: number | null;
}
export interface UrbanRuralSplit { taluk_name: string; urban: number; rural: number; }

// Education
export interface EducationOverview {
  total_schools: number; total_students: number | null; total_teachers: number | null;
  avg_literacy_rate: number | null; avg_dropout_rate: number | null;
  avg_enrollment_ratio: number | null;
  government_schools: number; private_schools: number; aided_schools: number;
}
export interface LiteracyTrend {
  year: number; literacy_rate: number | null;
  male_literacy_rate: number | null; female_literacy_rate: number | null;
}
export interface TalukEducationSummary {
  taluk_id: number; taluk_name: string;
  literacy_rate: number | null; gross_enrollment_ratio: number | null;
  dropout_rate: number | null; total_schools: number;
}

// Agriculture
export interface AgricultureOverview {
  total_crops: number; total_production_records: number;
  total_area_hectares: number | null; total_production_tonnes: number | null;
  avg_yield_kg_per_ha: number | null;
  food_grain_crops: number; cash_crops: number; horticulture_crops: number;
}
export interface YieldTrend { year: number; crop_name: string; yield_kg_per_ha: number | null; }
export interface TalukAgricultureSummary {
  taluk_id: number; taluk_name: string;
  total_area_hectares: number | null; total_production_tonnes: number | null;
  avg_yield_kg_per_ha: number | null; total_crops_grown: number;
}

// Healthcare
export interface HealthcareOverview {
  total_hospitals: number; total_phcs: number;
  total_beds: number | null; total_doctors: number | null; total_nurses: number | null;
  avg_imr: number | null; avg_mmr: number | null; avg_immunization: number | null;
  reference_year: number | null;
}
export interface HealthTrend {
  year: number; avg_imr: number | null; avg_mmr: number | null;
  avg_birth_rate: number | null; avg_death_rate: number | null;
}
export interface HospitalOut {
  id: number; taluk_id: number; name: string | null; type: string | null;
  beds: number | null; doctors: number | null; nurses: number | null;
  created_at: string;
}
export interface TalukHealthSummary {
  taluk_id: number; taluk_name: string; hospitals: number;
  total_beds: number | null; avg_imr: number | null; avg_immunization: number | null;
}
export interface DiseaseRecordOut {
  id: number; taluk_id: number; year: number;
  disease_name: string | null; cases_reported: number | null; deaths: number | null;
  created_at: string;
}

// Employment
export interface EmploymentOverview {
  total_workforce: number | null; total_employed: number | null;
  avg_unemployment_rate: number | null;
  agriculture_share_pct: number | null; industry_share_pct: number | null;
  services_share_pct: number | null; total_industries: number;
  reference_year: number | null;
}
export interface WorkforceTrend {
  year: number; total_workforce: number | null; unemployment_rate: number | null;
}
export interface IndustryOut {
  id: number; taluk_id: number; name: string | null; sector: string | null;
  type: string | null; employees: number | null; annual_turnover: number | null;
  created_at: string;
}

// Infrastructure
export interface InfrastructureOverview {
  total_roads_km: number | null; paved_roads_pct: number | null;
  electrification_pct: number | null; water_coverage_pct: number | null;
  avg_internet_coverage_pct: number | null; reference_year: number | null;
}
export interface TalukInfraSummary {
  taluk_id: number; taluk_name: string; total_roads_km: number | null;
  electrification_pct: number | null; water_coverage_pct: number | null;
  internet_coverage_pct: number | null;
}

// Environment
export interface EnvironmentOverview {
  total_forest_cover_sq_km: number | null; forest_cover_pct: number | null;
  total_water_bodies: number | null; avg_aqi: number | null;
  total_degraded_land_sq_km: number | null; reference_year: number | null;
}
export interface EnvironmentTrend {
  year: number; forest_cover_sq_km: number | null;
  avg_aqi: number | null; water_bodies_count: number | null;
}
export interface EnvironmentStatOut {
  id: number; taluk_id: number; year: number;
  forest_cover_sq_km: number | null; degraded_land_sq_km: number | null;
  water_bodies_count: number | null; aqi_average: number | null; created_at: string;
}

// Crime
export interface CrimeOverview {
  total_cases: number; total_solved: number;
  detection_rate: number | null; top_crime_type: string | null; reference_year: number | null;
}
export interface CrimeTrend {
  year: number; total_cases: number; total_solved: number; detection_rate: number | null;
}
export interface CrimeByType {
  crime_type: string; cases_registered: number; cases_solved: number;
}

// Tourism
export interface TourismOverview {
  total_spots: number; total_domestic: number | null; total_foreign: number | null;
  total_revenue_lakhs: number | null; top_spot: string | null; reference_year: number | null;
}
export interface TouristSpotOut {
  id: number; taluk_id: number; name: string | null; type: string | null;
  description: string | null; annual_visitors: number | null;
  latitude: number | null; longitude: number | null; created_at: string;
}
export interface TourismTrend {
  year: number; domestic_visitors: number | null;
  foreign_visitors: number | null; revenue_lakhs: number | null;
}

// Schemes
export interface SchemesOverview {
  total_schemes: number; active_schemes: number;
  total_budget_lakhs: number | null; total_beneficiaries: number | null;
  avg_completion_pct: number | null; reference_year: number | null;
}
export interface SchemeWithProgress {
  scheme_id: number; scheme_name: string; department: string | null;
  category: string | null; status: string | null;
  total_beneficiaries: number | null; total_target: number | null;
  avg_completion_pct: number | null;
  total_funds_released: number | null; total_funds_utilized: number | null;
}

// ETL
export interface ETLJobOut {
  id: number; name: string; source: string | null; status: string | null;
  started_at: string | null; completed_at: string | null;
  rows_processed: number | null; error_message: string | null; created_at: string;
}

// ML
export interface MLModelOut {
  id: number; name: string; version: string | null; module: string | null;
  algorithm: string | null; accuracy: number | null; trained_at: string | null;
  is_active: boolean; artifact_path: string | null; created_at: string;
}
export interface MLPredictionOut {
  id: number; model_id: number; taluk_id: number; year: number;
  prediction_type: string | null; predicted_value: number | null;
  confidence: number | null; created_at: string;
}

// AI Insights
export interface AIInsightOut {
  id: number; module: string | null; taluk_id: number | null;
  title: string | null; insight: string | null; severity: string | null;
  generated_at: string; is_read: boolean;
}
