import { useQuery } from '@tanstack/react-query';
import { Landmark, Users, Globe, TrendingUp, MapPin } from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { api, type TourismOverview, type TouristSpotOut, type TourismTrend } from '@/lib/api';

const SPOT_TYPE_COLORS: Record<string, string> = {
  nature: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-400',
  religious: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-400',
  heritage: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-400',
  adventure: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-400',
};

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

const fmtV = (n: number | null | undefined) =>
  n == null ? '—' : n >= 100000 ? `${(n / 100000).toFixed(2)}L` : n.toLocaleString('en-IN');

export default function TourismPage() {
  const { data: overview, isLoading: loadingOv } = useQuery<TourismOverview>({
    queryKey: ['tourism', 'overview'],
    queryFn: () => api.get('/tourism/overview'),
  });
  const { data: spots = [] } = useQuery<TouristSpotOut[]>({
    queryKey: ['tourism', 'spots'],
    queryFn: () => api.get('/tourism/spots'),
  });
  const { data: trends = [] } = useQuery<TourismTrend[]>({
    queryKey: ['tourism', 'trends'],
    queryFn: () => api.get('/tourism/trends'),
  });

  const topSpots = [...spots].sort((a, b) => (b.annual_visitors ?? 0) - (a.annual_visitors ?? 0)).slice(0, 6);

  return (
    <DashboardLayout title="Tourism">
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <KpiCard label="Tourist Spots" value={String(overview?.total_spots ?? '—')} sub="Registered attractions" icon={Landmark} loading={loadingOv} />
          <KpiCard label="Domestic Visitors" value={fmtV(overview?.total_domestic)} sub="2022" icon={Users} loading={loadingOv} />
          <KpiCard label="Foreign Visitors" value={fmtV(overview?.total_foreign)} sub="2022" icon={Globe} loading={loadingOv} />
          <KpiCard label="Revenue" value={overview?.total_revenue_lakhs ? `₹${overview.total_revenue_lakhs.toFixed(0)}L` : '—'} sub="Tourism revenue 2022" icon={TrendingUp} loading={loadingOv} />
          <KpiCard label="Top Attraction" value={overview?.top_spot ?? '—'} sub="Most visited" icon={MapPin} loading={loadingOv} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Visitor Trend</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v / 100000).toFixed(0)}L`} />
                  <Tooltip formatter={(v: number) => fmtV(v)} />
                  <Legend />
                  <Line type="monotone" dataKey="domestic_visitors" name="Domestic" stroke="hsl(209 81% 40%)" dot />
                  <Line type="monotone" dataKey="foreign_visitors" name="Foreign" stroke="hsl(45 90% 50%)" dot />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Top Spots by Annual Visitors</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={topSpots} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={v => `${(v / 1000).toFixed(0)}K`} />
                  <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v: number) => fmtV(v)} />
                  <Bar dataKey="annual_visitors" name="Annual Visitors" fill="hsl(142 71% 45%)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Spots cards */}
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-3">Tourist Attractions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {spots.map(s => (
              <Card key={s.id} className="border bg-card/60 hover:border-primary/40 transition-colors">
                <CardHeader className="pb-2 pt-4 px-4">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-sm font-semibold leading-snug">{s.name}</CardTitle>
                    {s.type && (
                      <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 font-medium capitalize ${SPOT_TYPE_COLORS[s.type] ?? 'bg-muted text-muted-foreground'}`}>
                        {s.type}
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{s.description}</p>
                  {s.annual_visitors && (
                    <p className="text-xs font-medium text-primary">{fmtV(s.annual_visitors)} annual visitors</p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
