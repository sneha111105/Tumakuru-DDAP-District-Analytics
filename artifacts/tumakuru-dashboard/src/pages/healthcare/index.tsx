import { useQuery } from '@tanstack/react-query';
import { HeartPulse, Hospital, Users, TrendingDown, Shield, Activity } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { api, type HealthcareOverview, type HealthTrend, type TalukHealthSummary, type HospitalOut } from '@/lib/api';

const COLORS = { primary: 'hsl(209 81% 40%)', secondary: 'hsl(0 72% 51%)', accent: 'hsl(142 71% 45%)' };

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

export default function HealthcarePage() {
  const { data: overview, isLoading: loadingOv } = useQuery<HealthcareOverview>({
    queryKey: ['healthcare', 'overview'],
    queryFn: () => api.get('/healthcare/overview'),
  });
  const { data: trends = [] } = useQuery<HealthTrend[]>({
    queryKey: ['healthcare', 'trends'],
    queryFn: () => api.get('/healthcare/trends'),
  });
  const { data: taluks = [] } = useQuery<TalukHealthSummary[]>({
    queryKey: ['healthcare', 'taluk-summary'],
    queryFn: () => api.get('/healthcare/taluk-summary'),
  });
  const { data: hospitals = [] } = useQuery<HospitalOut[]>({
    queryKey: ['healthcare', 'hospitals'],
    queryFn: () => api.get('/healthcare/hospitals'),
  });

  const hospitalTypeCount = hospitals.reduce<Record<string, number>>((acc, h) => {
    if (h.type) acc[h.type] = (acc[h.type] || 0) + 1;
    return acc;
  }, {});
  const typeData = Object.entries(hospitalTypeCount).map(([type, count]) => ({ type, count }));

  return (
    <DashboardLayout title="Healthcare">
      <div className="space-y-6">
        {/* KPI strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <KpiCard label="Hospitals" value={String(overview?.total_hospitals ?? '—')} sub="Across all taluks" icon={Hospital} loading={loadingOv} />
          <KpiCard label="PHCs" value={String(overview?.total_phcs ?? '—')} sub="Primary health centres" icon={HeartPulse} loading={loadingOv} />
          <KpiCard label="Total Beds" value={(overview?.total_beds ?? 0).toLocaleString('en-IN')} sub="Inpatient capacity" icon={Activity} loading={loadingOv} />
          <KpiCard label="Doctors" value={String(overview?.total_doctors ?? '—')} sub="Active personnel" icon={Users} loading={loadingOv} />
          <KpiCard label="Avg IMR" value={overview?.avg_imr ? `${overview.avg_imr}/1000` : '—'} sub="Infant mortality rate" icon={TrendingDown} loading={loadingOv} />
          <KpiCard label="Immunization" value={overview?.avg_immunization ? `${overview.avg_immunization}%` : '—'} sub="Coverage rate" icon={Shield} loading={loadingOv} />
        </div>

        {/* Trend charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Mortality Rate Trends</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="avg_imr" name="IMR (per 1000)" stroke={COLORS.secondary} dot />
                  <Line type="monotone" dataKey="avg_mmr" name="MMR (per 1L)" stroke={COLORS.primary} dot />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Hospitals by Type</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={typeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="type" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Count" fill={COLORS.primary} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Taluk table */}
        <Card className="border bg-card/60">
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="text-sm font-semibold">Taluk-wise Health Summary (2022)</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-muted-foreground text-left">
                  <th className="pb-2 font-medium">Taluk</th>
                  <th className="pb-2 font-medium text-right">Hospitals</th>
                  <th className="pb-2 font-medium text-right">Beds</th>
                  <th className="pb-2 font-medium text-right">IMR</th>
                  <th className="pb-2 font-medium text-right">Immunization %</th>
                </tr>
              </thead>
              <tbody>
                {taluks.map(t => (
                  <tr key={t.taluk_id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="py-2 font-medium">{t.taluk_name}</td>
                    <td className="py-2 text-right">{t.hospitals}</td>
                    <td className="py-2 text-right">{t.total_beds ?? '—'}</td>
                    <td className="py-2 text-right">
                      <span className={t.avg_imr && t.avg_imr > 28 ? 'text-destructive font-medium' : ''}>
                        {t.avg_imr ?? '—'}
                      </span>
                    </td>
                    <td className="py-2 text-right">
                      <span className={t.avg_immunization && t.avg_immunization >= 90 ? 'text-emerald-600 dark:text-emerald-400 font-medium' : ''}>
                        {t.avg_immunization ? `${t.avg_immunization}%` : '—'}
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
