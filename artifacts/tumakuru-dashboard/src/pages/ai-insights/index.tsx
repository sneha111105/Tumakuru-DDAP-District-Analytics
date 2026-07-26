import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Sparkles, AlertTriangle, Info, AlertCircle, CheckCheck } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { api, type AIInsightOut } from '@/lib/api';

const SEVERITY_CONFIG: Record<string, { icon: React.ElementType; color: string; bg: string; border: string }> = {
  info:     { icon: Info,          color: 'text-blue-600 dark:text-blue-400',   bg: 'bg-blue-50 dark:bg-blue-950/40',   border: 'border-blue-200 dark:border-blue-800' },
  warning:  { icon: AlertTriangle, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/40', border: 'border-amber-200 dark:border-amber-800' },
  critical: { icon: AlertCircle,   color: 'text-destructive',                   bg: 'bg-destructive/5',                 border: 'border-destructive/30' },
};

const MODULE_LABELS: Record<string, string> = {
  agriculture: 'Agriculture', education: 'Education', healthcare: 'Healthcare',
  employment: 'Employment', crime: 'Crime', tourism: 'Tourism',
  environment: 'Environment', schemes: 'Gov. Schemes', infrastructure: 'Infrastructure',
};

export default function AIInsightsPage() {
  const qc = useQueryClient();
  const { data: insights = [], isLoading } = useQuery<AIInsightOut[]>({
    queryKey: ['ai', 'insights'],
    queryFn: () => api.get('/ai/'),
  });

  const markRead = useMutation({
    mutationFn: (id: number) => api.patch<AIInsightOut>(`/ai/${id}/read`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['ai'] }),
  });

  const unread = insights.filter(i => !i.is_read).length;
  const critical = insights.filter(i => i.severity === 'critical').length;
  const warnings = insights.filter(i => i.severity === 'warning').length;

  const byModule = insights.reduce<Record<string, AIInsightOut[]>>((acc, i) => {
    const m = i.module ?? 'other';
    if (!acc[m]) acc[m] = [];
    acc[m].push(i);
    return acc;
  }, {});

  return (
    <DashboardLayout title="AI Insights">
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Insights', value: String(insights.length), icon: Sparkles, color: 'text-primary' },
            { label: 'Unread', value: String(unread), icon: Info, color: 'text-blue-500' },
            { label: 'Warnings', value: String(warnings), icon: AlertTriangle, color: 'text-amber-500' },
            { label: 'Critical', value: String(critical), icon: AlertCircle, color: 'text-destructive' },
          ].map(({ label, value, icon: Icon, color }) => (
            <Card key={label} className="bg-card/60 border">
              <CardHeader className="flex flex-row items-center justify-between pb-1 pt-4 px-5">
                <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
                <Icon className={`w-4 h-4 ${color}`} />
              </CardHeader>
              <CardContent className="px-5 pb-4">
                <p className="text-2xl font-bold font-display">{value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Critical first */}
        {['critical', 'warning', 'info'].map(severity => {
          const items = insights.filter(i => i.severity === severity);
          if (!items.length) return null;
          const cfg = SEVERITY_CONFIG[severity];
          const Icon = cfg.icon;
          return (
            <div key={severity}>
              <h3 className={`text-xs font-semibold uppercase tracking-widest mb-3 ${cfg.color}`}>
                {severity === 'critical' ? '🚨 Critical Alerts' : severity === 'warning' ? '⚠️ Warnings' : 'ℹ️ Insights'}
              </h3>
              <div className="space-y-3">
                {items.map(ins => (
                  <Card key={ins.id} className={`border ${cfg.border} ${cfg.bg} ${ins.is_read ? 'opacity-70' : ''}`}>
                    <CardContent className="px-5 py-4">
                      <div className="flex items-start gap-3">
                        <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${cfg.color}`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <p className="text-sm font-semibold">{ins.title}</p>
                            {ins.module && (
                              <span className="text-xs bg-background/60 border px-2 py-0.5 rounded-full text-muted-foreground">
                                {MODULE_LABELS[ins.module] ?? ins.module}
                              </span>
                            )}
                            {ins.is_read && (
                              <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                                <CheckCheck className="w-3 h-3" /> Read
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{ins.insight}</p>
                          <div className="flex items-center justify-between mt-2">
                            <p className="text-xs text-muted-foreground">
                              {new Date(ins.generated_at).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                            </p>
                            {!ins.is_read && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-xs h-6 px-2"
                                onClick={() => markRead.mutate(ins.id)}
                                disabled={markRead.isPending}
                              >
                                Mark read
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </DashboardLayout>
  );
}
