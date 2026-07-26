import { useQuery } from '@tanstack/react-query';
import { GraduationCap, School, BookOpen, TrendingUp, Users } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { api, type EducationOverview, type LiteracyTrend, type TalukEducationSummary } from '@/lib/api';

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

export default function EducationPage() {
  const { data: overview, isLoading: loadingOv } = useQuery<EducationOverview>({
    queryKey: ['education', 'overview'],
    queryFn: () => api.get('/education/overview'),
  });
  const { data: trends = [] } = useQuery<LiteracyTrend[]>({
    queryKey: ['education', 'literacy-trends'],
    queryFn: () => api.get('/education/literacy-trends'),
  });
  const { data: taluks = [] } = useQuery<TalukEducationSummary[]>({
    queryKey: ['education', 'taluk-comparison'],
    queryFn: () => api.get('/education/taluk-comparison?year=2021'),
  });

  return (
    <DashboardLayout title="Education">
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <KpiCard label="Total Schools" value={String(overview?.total_schools ?? '—')} sub="Across all taluks" icon={School} loading={loadingOv} />
          <KpiCard label="Total Students" value={(overview?.total_students ?? 0).toLocaleString('en-IN')} sub="Enrolled" icon={Users} loading={loadingOv} />
          <KpiCard label="Literacy Rate" value={overview?.avg_literacy_rate ? `${overview.avg_literacy_rate}%` : '—'} sub="District average" icon={BookOpen} loading={loadingOv} />
          <KpiCard label="Enrollment Ratio" value={overview?.avg_enrollment_ratio ? `${overview.avg_enrollment_ratio}%` : '—'} sub="Gross enrollment" icon={GraduationCap} loading={loadingOv} />
          <KpiCard label="Dropout Rate" value={overview?.avg_dropout_rate ? `${overview.avg_dropout_rate}%` : '—'} sub="District average" icon={TrendingUp} loading={loadingOv} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Literacy Rate Trend</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={trends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                  <YAxis domain={[60, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="literacy_rate" name="Overall" stroke="hsl(209 81% 40%)" dot />
                  <Line type="monotone" dataKey="male_literacy_rate" name="Male" stroke="hsl(45 90% 50%)" dot />
                  <Line type="monotone" dataKey="female_literacy_rate" name="Female" stroke="hsl(0 72% 51%)" dot />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Literacy Rate by Taluk (2021)</CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={taluks} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" domain={[60, 100]} tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="taluk_name" width={130} tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v) => `${v}%`} />
                  <Bar dataKey="literacy_rate" name="Literacy %" fill="hsl(142 71% 45%)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card className="border bg-card/60">
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="text-sm font-semibold">Taluk-wise Education Summary (2021)</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-muted-foreground text-left">
                  <th className="pb-2 font-medium">Taluk</th>
                  <th className="pb-2 font-medium text-right">Schools</th>
                  <th className="pb-2 font-medium text-right">Literacy %</th>
                  <th className="pb-2 font-medium text-right">GER %</th>
                  <th className="pb-2 font-medium text-right">Dropout %</th>
                </tr>
              </thead>
              <tbody>
                {taluks.map(t => (
                  <tr key={t.taluk_id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="py-2 font-medium">{t.taluk_name}</td>
                    <td className="py-2 text-right">{t.total_schools}</td>
                    <td className="py-2 text-right">
                      <span className={t.literacy_rate && t.literacy_rate >= 85 ? 'text-emerald-600 dark:text-emerald-400 font-medium' : ''}>
                        {t.literacy_rate ?? '—'}
                      </span>
                    </td>
                    <td className="py-2 text-right">{t.gross_enrollment_ratio ?? '—'}</td>
                    <td className="py-2 text-right">
                      <span className={t.dropout_rate && t.dropout_rate > 5 ? 'text-amber-500 font-medium' : ''}>
                        {t.dropout_rate ?? '—'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* School type breakdown */}
        {overview && (
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Government Schools', value: overview.government_schools, color: 'bg-blue-500' },
              { label: 'Private Schools', value: overview.private_schools, color: 'bg-purple-500' },
              { label: 'Aided Schools', value: overview.aided_schools, color: 'bg-amber-500' },
            ].map(({ label, value, color }) => (
              <Card key={label} className="bg-card/60 border text-center">
                <CardContent className="px-4 py-4">
                  <div className={`w-10 h-10 rounded-full ${color}/20 flex items-center justify-center mx-auto mb-2`}>
                    <School className={`w-5 h-5 ${color.replace('bg-', 'text-')}`} />
                  </div>
                  <p className="text-2xl font-bold font-display">{value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
