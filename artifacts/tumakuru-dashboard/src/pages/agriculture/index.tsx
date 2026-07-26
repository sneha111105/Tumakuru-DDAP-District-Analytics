import { useQuery } from '@tanstack/react-query';
import { Wheat, Map, TrendingUp, Droplets, BarChart3 } from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { api, type AgricultureOverview, type TalukAgricultureSummary } from '@/lib/api';

interface CropOut { id: number; name: string; type: string; season: string; }
interface RainfallMonthly { year: number; month: number; rainfall_mm: number | null; }

function KpiCard({ label, value, sub, icon: Icon, loading }: { label: string; value: string; sub?: string; icon: React.ElementType; loading?: boolean }) {
  return (
    <Card className="bg-card/60 border">
      <CardHeader className="flex flex-row items-center justify-between pb-1 pt-4 px-5">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <Icon className="w-4 h-4 text-primary" />
      </CardHeader>
      <CardContent className="px-5 pb-4">
        {loading ? <Skeleton className="h-8 w-24 mt-1" /> : (
          <>
            <p className="text-2xl font-bold font-display">{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
          </>
        )}
      </CardContent>
    </Card>
  );
}

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const TYPE_COLORS: Record<string, string> = {
  food_grain: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-400',
  cash_crop: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-400',
  horticulture: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-400',
};

export default function AgriculturePage() {
  const { data: overview, isLoading: loadingOv } = useQuery<AgricultureOverview>({
    queryKey: ['agriculture', 'overview'],
    queryFn: () => api.get('/agriculture/overview'),
  });
  const { data: taluks = [] } = useQuery<TalukAgricultureSummary[]>({
    queryKey: ['agriculture', 'taluk-comparison', 2022],
    queryFn: () => api.get('/agriculture/taluk-comparison?year=2022'),
  });
  const { data: crops = [] } = useQuery<CropOut[]>({
    queryKey: ['agriculture', 'crops'],
    queryFn: () => api.get('/agriculture/crops'),
  });
  const { data: rainfall = [] } = useQuery<RainfallMonthly[]>({
    queryKey: ['agriculture', 'rainfall', 2022],
    queryFn: () => api.get('/agriculture/rainfall?year=2022'),
  });

  // Aggregate monthly rainfall across all taluks
  const monthlyRainfall = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const entries = rainfall.filter(r => r.month === month);
    const avg = entries.length ? entries.reduce((s, r) => s + (r.rainfall_mm ?? 0), 0) / entries.length : 0;
    return { month: MONTH_NAMES[i], avg_mm: Math.round(avg) };
  });

  return (
    <DashboardLayout title="Agriculture">
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <KpiCard label="Total Crops" value={String(overview?.total_crops ?? '—')} sub="Varieties tracked" icon={Wheat} loading={loadingOv} />
          <KpiCard label="Area Under Crop" value={overview?.total_area_hectares ? `${(overview.total_area_hectares / 1000).toFixed(0)}K ha` : '—'} sub="2022 total" icon={Map} loading={loadingOv} />
          <KpiCard label="Total Production" value={overview?.total_production_tonnes ? `${(overview.total_production_tonnes / 1000).toFixed(0)}K MT` : '—'} sub="2022 total" icon={BarChart3} loading={loadingOv} />
          <KpiCard label="Avg Yield" value={overview?.avg_yield_kg_per_ha ? `${overview.avg_yield_kg_per_ha.toFixed(0)} kg/ha` : '—'} sub="All crops 2022" icon={TrendingUp} loading={loadingOv} />
          <KpiCard label="Cash Crops" value={String(overview?.cash_crops ?? '—')} sub="Sericulture & groundnut" icon={Droplets} loading={loadingOv} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Production by Taluk (2022)</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={taluks}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="taluk_name" tick={{ fontSize: 9 }} angle={-30} textAnchor="end" height={50} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
                  <Tooltip formatter={(v: number) => `${v.toLocaleString('en-IN')} MT`} />
                  <Bar dataKey="total_production_tonnes" name="Production (MT)" fill="hsl(142 71% 45%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Monthly Rainfall — Avg across Taluks (2022, mm)</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={monthlyRainfall}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="avg_mm" name="Rainfall (mm)" fill="hsl(209 81% 40%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Crop Varieties — Tumakuru District</CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-4">
              <div className="flex flex-wrap gap-2">
                {crops.map(c => (
                  <div key={c.id} className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${TYPE_COLORS[c.type] ?? 'bg-muted text-muted-foreground'}`}>
                    {c.name} · <span className="opacity-70 capitalize">{c.season}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Area under Crops by Taluk (ha)</CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground text-left">
                    <th className="pb-2 font-medium">Taluk</th>
                    <th className="pb-2 font-medium text-right">Area (ha)</th>
                    <th className="pb-2 font-medium text-right">Production (MT)</th>
                    <th className="pb-2 font-medium text-right">Yield (kg/ha)</th>
                  </tr>
                </thead>
                <tbody>
                  {taluks.map(t => (
                    <tr key={t.taluk_id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="py-2 font-medium">{t.taluk_name}</td>
                      <td className="py-2 text-right">{t.total_area_hectares?.toLocaleString('en-IN') ?? '—'}</td>
                      <td className="py-2 text-right">{t.total_production_tonnes?.toLocaleString('en-IN') ?? '—'}</td>
                      <td className="py-2 text-right">{t.avg_yield_kg_per_ha?.toLocaleString('en-IN') ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
