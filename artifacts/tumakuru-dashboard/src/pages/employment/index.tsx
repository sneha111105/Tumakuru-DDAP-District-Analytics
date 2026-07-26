import { useQuery } from '@tanstack/react-query';
import { Briefcase, Users, TrendingDown, Factory, Tractor, ShoppingBag } from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { api, type EmploymentOverview, type WorkforceTrend, type IndustryOut } from '@/lib/api';

const PIE_COLORS = ['hsl(142 71% 45%)', 'hsl(209 81% 40%)', 'hsl(45 90% 50%)'];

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

const fmt = (n: number | null | undefined) =>
  n == null ? '—' : n >= 100000 ? `${(n / 100000).toFixed(2)}L` : n.toLocaleString('en-IN');

export default function EmploymentPage() {
  const { data: overview, isLoading: loadingOv } = useQuery<EmploymentOverview>({
    queryKey: ['employment', 'overview'],
    queryFn: () => api.get('/employment/overview'),
  });
  const { data: trends = [] } = useQuery<WorkforceTrend[]>({
    queryKey: ['employment', 'trends'],
    queryFn: () => api.get('/employment/trends'),
  });
  const { data: industries = [] } = useQuery<IndustryOut[]>({
    queryKey: ['employment', 'industries'],
    queryFn: () => api.get('/employment/industries'),
  });

  const sectorPie = [
    { name: 'Agriculture', value: overview?.agriculture_share_pct ?? 0 },
    { name: 'Industry', value: overview?.industry_share_pct ?? 0 },
    { name: 'Services', value: overview?.services_share_pct ?? 0 },
  ];

  const topIndustries = [...industries].sort((a, b) => (b.employees ?? 0) - (a.employees ?? 0)).slice(0, 8);

  return (
    <DashboardLayout title="Employment">
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <KpiCard label="Total Workforce" value={fmt(overview?.total_workforce)} sub="District-wide" icon={Users} loading={loadingOv} />
          <KpiCard label="Employed" value={fmt(overview?.total_employed)} sub="Active workers" icon={Briefcase} loading={loadingOv} />
          <KpiCard label="Unemployment" value={overview?.avg_unemployment_rate ? `${overview.avg_unemployment_rate}%` : '—'} sub="Rate 2022" icon={TrendingDown} loading={loadingOv} />
          <KpiCard label="Agriculture" value={overview?.agriculture_share_pct ? `${overview.agriculture_share_pct}%` : '—'} sub="Of workforce" icon={Tractor} loading={loadingOv} />
          <KpiCard label="Industry" value={overview?.industry_share_pct ? `${overview.industry_share_pct}%` : '—'} sub="Of workforce" icon={Factory} loading={loadingOv} />
          <KpiCard label="Services" value={overview?.services_share_pct ? `${overview.services_share_pct}%` : '—'} sub="Of workforce" icon={ShoppingBag} loading={loadingOv} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Workforce by Sector</CardTitle>
            </CardHeader>
            <CardContent className="pb-4 flex items-center justify-center">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={sectorPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, value }) => `${name}: ${value}%`}>
                    {sectorPie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => `${v}%`} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Top Industries by Employment</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={topIndustries} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="employees" name="Employees" fill="hsl(209 81% 40%)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Industries table */}
        <Card className="border bg-card/60">
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="text-sm font-semibold">Major Industries — Tumakuru District</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-muted-foreground text-left">
                  <th className="pb-2 font-medium">Industry</th>
                  <th className="pb-2 font-medium">Sector</th>
                  <th className="pb-2 font-medium">Type</th>
                  <th className="pb-2 font-medium text-right">Employees</th>
                  <th className="pb-2 font-medium text-right">Turnover (₹ Cr)</th>
                </tr>
              </thead>
              <tbody>
                {industries.map(ind => (
                  <tr key={ind.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="py-2 font-medium">{ind.name}</td>
                    <td className="py-2 text-muted-foreground">{ind.sector}</td>
                    <td className="py-2">
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full capitalize">{ind.type}</span>
                    </td>
                    <td className="py-2 text-right">{ind.employees?.toLocaleString('en-IN') ?? '—'}</td>
                    <td className="py-2 text-right">{ind.annual_turnover ? `₹${ind.annual_turnover.toFixed(1)}` : '—'}</td>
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
