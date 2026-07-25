import { useQuery } from '@tanstack/react-query';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  LineChart, Line, ResponsiveContainer,
} from 'recharts';
import {
  Users, MapPin, Building2, HeartPulse,
  TrendingUp, Home, Landmark,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { api, type DistrictSummary, type PopulationTrend, type TalukDemographicRow, type UrbanRuralSplit } from '@/lib/api';

// ── Small helpers ───────────────────────────────────────────────────────────

const fmt = (n: number | null | undefined) =>
  n == null ? '—' : n >= 1_000_000 ? `${(n / 1_000_000).toFixed(2)}M` : n.toLocaleString('en-IN');

const CHART_COLORS = {
  primary: 'hsl(209 81% 40%)',
  secondary: 'hsl(179 80% 35%)',
  accent: 'hsl(45 90% 50%)',
  muted: 'hsl(209 20% 60%)',
};

function KpiCard({
  label, value, sub, icon: Icon, loading,
}: { label: string; value: string; sub?: string; icon: React.ElementType; loading?: boolean }) {
  return (
    <Card className="bg-card/60 border">
      <CardHeader className="flex flex-row items-center justify-between pb-1 pt-4 px-5">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <Icon className="w-4 h-4 text-primary" />
      </CardHeader>
      <CardContent className="px-5 pb-4">
        {loading ? (
          <Skeleton className="h-8 w-24 mt-1" />
        ) : (
          <>
            <p className="text-2xl font-bold font-display">{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
          </>
        )}
      </CardContent>
    </Card>
  );
}

// ── Page ────────────────────────────────────────────────────────────────────

const CENSUS_YEAR = 2021;

export default function DistrictPage() {
  const { data: summary, isLoading: loadingSummary } = useQuery<DistrictSummary>({
    queryKey: ['district', 'summary', CENSUS_YEAR],
    queryFn: () => api.get(`/district/summary?year=${CENSUS_YEAR}`),
  });

  const { data: trend = [], isLoading: loadingTrend } = useQuery<PopulationTrend[]>({
    queryKey: ['district', 'trend'],
    queryFn: () => api.get('/district/population-trend'),
  });

  const { data: taluks = [], isLoading: loadingTaluks } = useQuery<TalukDemographicRow[]>({
    queryKey: ['district', 'taluks', CENSUS_YEAR],
    queryFn: () => api.get(`/district/taluk-demographics?year=${CENSUS_YEAR}`),
  });

  const { data: urbanRural = [] } = useQuery<UrbanRuralSplit[]>({
    queryKey: ['district', 'urban-rural', CENSUS_YEAR],
    queryFn: () => api.get(`/district/urban-rural-split?year=${CENSUS_YEAR}`),
  });

  const kpis = [
    { label: 'Total Population',   value: fmt(summary?.total_population),          sub: `${CENSUS_YEAR} Census`, icon: Users         },
    { label: 'Total Area',         value: summary ? `${summary.total_area_sq_km?.toLocaleString('en-IN')} km²` : '—', sub: 'District area', icon: MapPin },
    { label: 'Number of Taluks',   value: String(summary?.taluk_count ?? '—'),     sub: 'Administrative units', icon: Landmark       },
    { label: 'Sex Ratio',          value: summary?.avg_sex_ratio ? `${summary.avg_sex_ratio}/1000` : '—', sub: 'Females per 1000 males', icon: TrendingUp },
    { label: 'Urban Population',   value: fmt(summary?.urban_population),           sub: 'Living in urban areas', icon: Building2     },
    { label: 'Rural Population',   value: fmt(summary?.rural_population),           sub: 'Living in rural areas', icon: Home          },
    { label: 'Schools',            value: String(summary?.total_schools ?? '—'),   sub: 'Across all taluks', icon: Building2         },
    { label: 'Hospitals',          value: String(summary?.total_hospitals ?? '—'), sub: 'Across all taluks', icon: HeartPulse        },
  ];

  const popCompareData = taluks
    .filter(t => t.total_population)
    .sort((a, b) => (b.total_population ?? 0) - (a.total_population ?? 0))
    .map(t => ({
      name: t.taluk_name.replace('Chikkanayakanahalli', 'CN Halli'),
      population: t.total_population,
      density: t.population_density,
    }));

  const trendData = trend.map(t => ({
    year: t.year,
    'Total': t.total_population,
    'Urban': t.urban_population,
    'Rural': t.rural_population,
  }));

  const noData = !loadingSummary && !summary?.total_population;

  return (
    <DashboardLayout title="District Overview">
      {noData && (
        <div className="mb-4 px-4 py-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm">
          No census data yet. Run the ETL pipeline to load data:
          <code className="ml-2 bg-black/20 px-1.5 py-0.5 rounded text-xs">
            python -m backend.etl.run_census --file backend/data/csv/census_sample.csv
          </code>
        </div>
      )}

      {/* KPI strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {kpis.slice(0, 4).map(k => (
          <KpiCard key={k.label} {...k} loading={loadingSummary} />
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        {kpis.slice(4).map(k => (
          <KpiCard key={k.label} {...k} loading={loadingSummary} />
        ))}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-2 gap-5 mb-8">
        {/* Population by taluk */}
        <Card className="bg-card/60 border">
          <CardHeader className="px-5 pt-5 pb-2">
            <CardTitle className="text-sm font-semibold">Population by Taluk ({CENSUS_YEAR})</CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            {loadingTaluks ? (
              <Skeleton className="h-56 w-full" />
            ) : popCompareData.length === 0 ? (
              <div className="h-56 flex items-center justify-center text-sm text-muted-foreground">No data</div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={popCompareData} margin={{ left: -10, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} interval={0} angle={-30} textAnchor="end" height={48} />
                  <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
                  <Tooltip formatter={(v: number) => v.toLocaleString('en-IN')} contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 6, fontSize: 12 }} />
                  <Bar dataKey="population" name="Population" fill={CHART_COLORS.primary} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Urban vs Rural split */}
        <Card className="bg-card/60 border">
          <CardHeader className="px-5 pt-5 pb-2">
            <CardTitle className="text-sm font-semibold">Urban vs Rural Split ({CENSUS_YEAR})</CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            {loadingTaluks ? (
              <Skeleton className="h-56 w-full" />
            ) : urbanRural.length === 0 ? (
              <div className="h-56 flex items-center justify-center text-sm text-muted-foreground">No data</div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={urbanRural} margin={{ left: -10, right: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="taluk_name" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} interval={0} angle={-30} textAnchor="end" height={48} />
                  <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
                  <Tooltip formatter={(v: number) => v.toLocaleString('en-IN')} contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 6, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="urban" name="Urban" stackId="a" fill={CHART_COLORS.primary} />
                  <Bar dataKey="rural" name="Rural" stackId="a" fill={CHART_COLORS.secondary} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Population trend */}
      <Card className="bg-card/60 border mb-8">
        <CardHeader className="px-5 pt-5 pb-2">
          <CardTitle className="text-sm font-semibold">District Population Trend</CardTitle>
        </CardHeader>
        <CardContent className="px-2 pb-4">
          {loadingTrend ? (
            <Skeleton className="h-48 w-full" />
          ) : trendData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-sm text-muted-foreground">No data</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={trendData} margin={{ left: -10, right: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={v => `${(v/1_000_000).toFixed(1)}M`} />
                <Tooltip formatter={(v: number) => v.toLocaleString('en-IN')} contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 6, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="Total" stroke={CHART_COLORS.primary} strokeWidth={2} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="Urban" stroke={CHART_COLORS.secondary} strokeWidth={2} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="Rural"  stroke={CHART_COLORS.accent}    strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Taluk table */}
      <Card className="bg-card/60 border">
        <CardHeader className="px-5 pt-5 pb-2">
          <CardTitle className="text-sm font-semibold">Taluk-wise Demographics ({CENSUS_YEAR})</CardTitle>
        </CardHeader>
        <CardContent className="px-0 pb-1">
          {loadingTaluks ? (
            <div className="px-5 space-y-2 pb-4">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}</div>
          ) : taluks.length === 0 ? (
            <div className="h-24 flex items-center justify-center text-sm text-muted-foreground">No data</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    {['Taluk', 'Area (km²)', 'Population', 'Male', 'Female', 'Sex Ratio', 'Urban', 'Rural', 'Density'].map(h => (
                      <th key={h} className="text-left px-5 py-2.5 font-medium whitespace-nowrap text-xs">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {taluks.map((t, i) => (
                    <tr key={t.taluk_id} className={`border-b border-border/50 hover:bg-muted/20 transition-colors ${i % 2 === 0 ? '' : 'bg-muted/5'}`}>
                      <td className="px-5 py-2.5 font-medium whitespace-nowrap">{t.taluk_name}</td>
                      <td className="px-5 py-2.5 text-muted-foreground">{t.area_sq_km?.toLocaleString('en-IN') ?? '—'}</td>
                      <td className="px-5 py-2.5">{fmt(t.total_population)}</td>
                      <td className="px-5 py-2.5 text-muted-foreground">{fmt(t.male_population)}</td>
                      <td className="px-5 py-2.5 text-muted-foreground">{fmt(t.female_population)}</td>
                      <td className="px-5 py-2.5">{t.sex_ratio ?? '—'}</td>
                      <td className="px-5 py-2.5 text-muted-foreground">{fmt(t.urban_population)}</td>
                      <td className="px-5 py-2.5 text-muted-foreground">{fmt(t.rural_population)}</td>
                      <td className="px-5 py-2.5 text-muted-foreground">{t.population_density?.toFixed(1) ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
