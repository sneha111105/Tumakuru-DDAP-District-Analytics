import { useQuery } from '@tanstack/react-query';
import { Leaf, Trees, Droplets, Wind, AlertTriangle } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { api, type EnvironmentOverview, type EnvironmentTrend, type EnvironmentStatOut } from '@/lib/api';

function KpiCard({ label, value, sub, icon: Icon, loading, warn }: { label: string; value: string; sub?: string; icon: React.ElementType; loading?: boolean; warn?: boolean }) {
  return (
    <Card className={`bg-card/60 border ${warn ? 'border-amber-500/50' : ''}`}>
      <CardHeader className="flex flex-row items-center justify-between pb-1 pt-4 px-5">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
        <Icon className={`w-4 h-4 ${warn ? 'text-amber-500' : 'text-primary'}`} />
      </CardHeader>
      <CardContent className="px-5 pb-4">
        {loading ? <Skeleton className="h-8 w-24 mt-1" /> : (
          <>
            <p className={`text-2xl font-bold font-display ${warn ? 'text-amber-500' : ''}`}>{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function EnvironmentPage() {
  const { data: overview, isLoading: loadingOv } = useQuery<EnvironmentOverview>({
    queryKey: ['environment', 'overview'],
    queryFn: () => api.get('/environment/overview'),
  });
  const { data: trends = [] } = useQuery<EnvironmentTrend[]>({
    queryKey: ['environment', 'trends'],
    queryFn: () => api.get('/environment/trends'),
  });
  const { data: stats = [] } = useQuery<EnvironmentStatOut[]>({
    queryKey: ['environment', 'stats'],
    queryFn: () => api.get('/environment/stats?year=2022'),
  });

  return (
    <DashboardLayout title="Environment">
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <KpiCard label="Forest Cover" value={overview?.total_forest_cover_sq_km ? `${overview.total_forest_cover_sq_km.toLocaleString('en-IN')} km²` : '—'} sub="Total forest area" icon={Trees} loading={loadingOv} />
          <KpiCard label="Forest %" value={overview?.forest_cover_pct ? `${overview.forest_cover_pct}%` : '—'} sub="Of district area" icon={Leaf} loading={loadingOv} />
          <KpiCard label="Water Bodies" value={String(overview?.total_water_bodies ?? '—')} sub="Lakes & tanks" icon={Droplets} loading={loadingOv} />
          <KpiCard label="Avg AQI" value={String(overview?.avg_aqi ?? '—')} sub="Air quality index" icon={Wind} loading={loadingOv} />
          <KpiCard label="Degraded Land" value={overview?.total_degraded_land_sq_km ? `${overview.total_degraded_land_sq_km.toFixed(0)} km²` : '—'} sub="Needs restoration" icon={AlertTriangle} loading={loadingOv} warn />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Forest Cover Trend (km²)</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="forest_cover_sq_km" name="Forest Cover (km²)" stroke="hsl(142 71% 45%)" fill="hsl(142 71% 45% / 0.2)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">AQI Trend</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="avg_aqi" name="Avg AQI" stroke="hsl(45 90% 50%)" fill="hsl(45 90% 50% / 0.2)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card className="border bg-card/60">
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="text-sm font-semibold">Forest vs Degraded Land by Taluk (km²) — 2022</CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={stats}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="taluk_id" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="forest_cover_sq_km" name="Forest Cover" fill="hsl(142 71% 45%)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="degraded_land_sq_km" name="Degraded Land" fill="hsl(0 72% 51%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border bg-card/60">
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="text-sm font-semibold">Taluk-wise Environmental Data (2022)</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-muted-foreground text-left">
                  <th className="pb-2 font-medium">Taluk</th>
                  <th className="pb-2 font-medium text-right">Forest (km²)</th>
                  <th className="pb-2 font-medium text-right">Degraded (km²)</th>
                  <th className="pb-2 font-medium text-right">Water Bodies</th>
                  <th className="pb-2 font-medium text-right">AQI</th>
                </tr>
              </thead>
              <tbody>
                {stats.map(s => (
                  <tr key={s.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="py-2 font-medium">Taluk {s.taluk_id}</td>
                    <td className="py-2 text-right text-emerald-600 dark:text-emerald-400">{s.forest_cover_sq_km ?? '—'}</td>
                    <td className="py-2 text-right text-destructive">{s.degraded_land_sq_km ?? '—'}</td>
                    <td className="py-2 text-right">{s.water_bodies_count ?? '—'}</td>
                    <td className="py-2 text-right">
                      <span className={s.aqi_average && s.aqi_average > 60 ? 'text-amber-500 font-medium' : ''}>
                        {s.aqi_average ?? '—'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
