import { useQuery } from '@tanstack/react-query';
import { Building2, Zap, Droplets, Wifi, Route } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { api, type InfrastructureOverview, type TalukInfraSummary } from '@/lib/api';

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

function PctBar({ value, label }: { value: number | null; label: string }) {
  const pct = value ?? 0;
  const color = pct >= 90 ? 'bg-emerald-500' : pct >= 70 ? 'bg-amber-500' : 'bg-destructive';
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{pct.toFixed(1)}%</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function InfrastructurePage() {
  const { data: overview, isLoading: loadingOv } = useQuery<InfrastructureOverview>({
    queryKey: ['infrastructure', 'overview'],
    queryFn: () => api.get('/infrastructure/overview'),
  });
  const { data: taluks = [] } = useQuery<TalukInfraSummary[]>({
    queryKey: ['infrastructure', 'taluk-summary'],
    queryFn: () => api.get('/infrastructure/taluk-summary'),
  });

  const radarData = taluks.slice(0, 6).map(t => ({
    taluk: t.taluk_name.substring(0, 8),
    Electrification: t.electrification_pct ?? 0,
    Water: t.water_coverage_pct ?? 0,
    Internet: t.internet_coverage_pct ?? 0,
  }));

  return (
    <DashboardLayout title="Infrastructure">
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <KpiCard label="Total Roads" value={overview?.total_roads_km ? `${overview.total_roads_km.toLocaleString('en-IN')} km` : '—'} sub="District road network" icon={Route} loading={loadingOv} />
          <KpiCard label="Paved Roads" value={overview?.paved_roads_pct ? `${overview.paved_roads_pct}%` : '—'} sub="Metalled/paved" icon={Building2} loading={loadingOv} />
          <KpiCard label="Electrification" value={overview?.electrification_pct ? `${overview.electrification_pct}%` : '—'} sub="Villages electrified" icon={Zap} loading={loadingOv} />
          <KpiCard label="Water Coverage" value={overview?.water_coverage_pct ? `${overview.water_coverage_pct}%` : '—'} sub="HH with tap water" icon={Droplets} loading={loadingOv} />
          <KpiCard label="Internet" value={overview?.avg_internet_coverage_pct ? `${overview.avg_internet_coverage_pct}%` : '—'} sub="Avg coverage" icon={Wifi} loading={loadingOv} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Roads by Taluk (km)</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={taluks}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="taluk_name" tick={{ fontSize: 9 }} angle={-30} textAnchor="end" height={50} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="total_roads_km" name="Total Roads (km)" fill="hsl(209 81% 40%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Infrastructure Coverage by Taluk</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis dataKey="taluk" tick={{ fontSize: 10 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9 }} />
                  <Radar name="Electrification" dataKey="Electrification" stroke="hsl(45 90% 50%)" fill="hsl(45 90% 50%)" fillOpacity={0.2} />
                  <Radar name="Water" dataKey="Water" stroke="hsl(209 81% 40%)" fill="hsl(209 81% 40%)" fillOpacity={0.2} />
                  <Radar name="Internet" dataKey="Internet" stroke="hsl(142 71% 45%)" fill="hsl(142 71% 45%)" fillOpacity={0.2} />
                  <Legend />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card className="border bg-card/60">
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="text-sm font-semibold">Taluk Infrastructure Status (2022)</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4">
            <div className="space-y-5">
              {taluks.map(t => (
                <div key={t.taluk_id}>
                  <p className="text-sm font-medium mb-2">{t.taluk_name}</p>
                  <div className="grid grid-cols-3 gap-3">
                    <PctBar value={t.electrification_pct} label="Electrification" />
                    <PctBar value={t.water_coverage_pct} label="Water Coverage" />
                    <PctBar value={t.internet_coverage_pct} label="Internet" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
