import { useQuery } from '@tanstack/react-query';
import { BarChart3, Users, IndianRupee, CheckCircle, Clock } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer,
} from 'recharts';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { api, type SchemesOverview, type SchemeWithProgress } from '@/lib/api';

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

const fmtL = (n: number | null | undefined) =>
  n == null ? '—' : `₹${n.toLocaleString('en-IN')}L`;
const fmtN = (n: number | null | undefined) =>
  n == null ? '—' : n >= 100000 ? `${(n / 100000).toFixed(2)}L` : n.toLocaleString('en-IN');

export default function SchemesPage() {
  const { data: overview, isLoading: loadingOv } = useQuery<SchemesOverview>({
    queryKey: ['schemes', 'overview'],
    queryFn: () => api.get('/schemes/overview'),
  });
  const { data: summary = [] } = useQuery<SchemeWithProgress[]>({
    queryKey: ['schemes', 'summary'],
    queryFn: () => api.get('/schemes/summary'),
  });

  const chartData = summary
    .filter(s => s.total_beneficiaries)
    .sort((a, b) => (b.total_beneficiaries ?? 0) - (a.total_beneficiaries ?? 0))
    .slice(0, 8);

  const fundsData = summary
    .filter(s => s.total_funds_released)
    .sort((a, b) => (b.total_funds_released ?? 0) - (a.total_funds_released ?? 0))
    .slice(0, 8);

  return (
    <DashboardLayout title="Government Schemes">
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <KpiCard label="Total Schemes" value={String(overview?.total_schemes ?? '—')} sub="District-wide" icon={BarChart3} loading={loadingOv} />
          <KpiCard label="Active Schemes" value={String(overview?.active_schemes ?? '—')} sub="Currently running" icon={CheckCircle} loading={loadingOv} />
          <KpiCard label="Total Budget" value={overview?.total_budget_lakhs ? fmtL(overview.total_budget_lakhs) : '—'} sub="Allocated funds" icon={IndianRupee} loading={loadingOv} />
          <KpiCard label="Beneficiaries" value={fmtN(overview?.total_beneficiaries)} sub="2022 district total" icon={Users} loading={loadingOv} />
          <KpiCard label="Avg Completion" value={overview?.avg_completion_pct ? `${overview.avg_completion_pct}%` : '—'} sub="Across all schemes" icon={Clock} loading={loadingOv} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Beneficiaries by Scheme</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
                  <YAxis type="category" dataKey="scheme_name" width={160} tick={{ fontSize: 9 }} />
                  <Tooltip formatter={(v: number) => fmtN(v)} />
                  <Bar dataKey="total_beneficiaries" name="Beneficiaries" fill="hsl(209 81% 40%)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Funds Released vs Utilized (₹L)</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={fundsData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="scheme_name" width={160} tick={{ fontSize: 9 }} />
                  <Tooltip formatter={(v: number) => fmtL(v)} />
                  <Legend />
                  <Bar dataKey="total_funds_released" name="Released (₹L)" fill="hsl(209 81% 40%)" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="total_funds_utilized" name="Utilized (₹L)" fill="hsl(142 71% 45%)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card className="border bg-card/60">
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="text-sm font-semibold">Scheme-wise Progress Summary (2022)</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-muted-foreground text-left">
                  <th className="pb-2 font-medium">Scheme</th>
                  <th className="pb-2 font-medium">Department</th>
                  <th className="pb-2 font-medium">Category</th>
                  <th className="pb-2 font-medium text-right">Beneficiaries</th>
                  <th className="pb-2 font-medium text-right">Completion</th>
                  <th className="pb-2 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {summary.map(s => (
                  <tr key={s.scheme_id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="py-2 font-medium">{s.scheme_name}</td>
                    <td className="py-2 text-muted-foreground text-xs">{s.department}</td>
                    <td className="py-2 text-xs">
                      <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full">{s.category}</span>
                    </td>
                    <td className="py-2 text-right">{fmtN(s.total_beneficiaries)}</td>
                    <td className="py-2 text-right">
                      {s.avg_completion_pct != null ? (
                        <span className={s.avg_completion_pct >= 90 ? 'text-emerald-600 dark:text-emerald-400 font-medium' : s.avg_completion_pct < 70 ? 'text-amber-500 font-medium' : ''}>
                          {s.avg_completion_pct}%
                        </span>
                      ) : '—'}
                    </td>
                    <td className="py-2 text-right">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.status === 'active' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-400' : 'bg-muted text-muted-foreground'}`}>
                        {s.status}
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
