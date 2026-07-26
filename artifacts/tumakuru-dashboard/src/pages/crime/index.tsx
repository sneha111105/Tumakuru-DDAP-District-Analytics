import { useQuery } from '@tanstack/react-query';
import { ShieldAlert, ShieldCheck, TrendingDown, Search } from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { api, type CrimeOverview, type CrimeTrend, type CrimeByType } from '@/lib/api';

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

export default function CrimePage() {
  const { data: overview, isLoading: loadingOv } = useQuery<CrimeOverview>({
    queryKey: ['crime', 'overview'],
    queryFn: () => api.get('/crime/overview'),
  });
  const { data: trends = [] } = useQuery<CrimeTrend[]>({
    queryKey: ['crime', 'trends'],
    queryFn: () => api.get('/crime/trends'),
  });
  const { data: byType = [] } = useQuery<CrimeByType[]>({
    queryKey: ['crime', 'by-type'],
    queryFn: () => api.get('/crime/by-type'),
  });

  return (
    <DashboardLayout title="Crime & Law">
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard label="Total Cases" value={(overview?.total_cases ?? 0).toLocaleString('en-IN')} sub="2022 registered" icon={ShieldAlert} loading={loadingOv} />
          <KpiCard label="Cases Solved" value={(overview?.total_solved ?? 0).toLocaleString('en-IN')} sub="2022 detected" icon={ShieldCheck} loading={loadingOv} />
          <KpiCard label="Detection Rate" value={overview?.detection_rate ? `${overview.detection_rate}%` : '—'} sub="Solve rate" icon={Search} loading={loadingOv} />
          <KpiCard label="Top Crime Type" value={overview?.top_crime_type ?? '—'} sub="Most registered 2022" icon={TrendingDown} loading={loadingOv} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Crime Trend (Registered vs Solved)</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="total_cases" name="Registered" stroke="hsl(0 72% 51%)" dot />
                  <Line type="monotone" dataKey="total_solved" name="Solved" stroke="hsl(142 71% 45%)" dot />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Cases by Crime Type (2022)</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={byType} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="crime_type" width={120} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="cases_registered" name="Registered" fill="hsl(0 72% 51%)" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="cases_solved" name="Solved" fill="hsl(142 71% 45%)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card className="border bg-card/60">
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="text-sm font-semibold">Crime Breakdown by Type (2022)</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-muted-foreground text-left">
                  <th className="pb-2 font-medium">Crime Type</th>
                  <th className="pb-2 font-medium text-right">Registered</th>
                  <th className="pb-2 font-medium text-right">Solved</th>
                  <th className="pb-2 font-medium text-right">Detection Rate</th>
                </tr>
              </thead>
              <tbody>
                {byType.map((r, i) => {
                  const rate = r.cases_registered > 0 ? (r.cases_solved / r.cases_registered * 100).toFixed(1) : '—';
                  return (
                    <tr key={i} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="py-2 font-medium">{r.crime_type}</td>
                      <td className="py-2 text-right">{r.cases_registered.toLocaleString('en-IN')}</td>
                      <td className="py-2 text-right">{r.cases_solved.toLocaleString('en-IN')}</td>
                      <td className="py-2 text-right">
                        <span className={parseFloat(rate as string) >= 85 ? 'text-emerald-600 dark:text-emerald-400 font-medium' : parseFloat(rate as string) < 70 ? 'text-destructive' : ''}>
                          {rate === '—' ? '—' : `${rate}%`}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
