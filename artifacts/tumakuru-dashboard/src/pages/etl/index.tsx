import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Database, CheckCircle, XCircle, Clock, RefreshCw } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { api, type ETLJobOut } from '@/lib/api';

const STATUS_CONFIG: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  success: { icon: CheckCircle, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-900/40' },
  failed:  { icon: XCircle,    color: 'text-destructive',                         bg: 'bg-destructive/10' },
  running: { icon: RefreshCw,  color: 'text-blue-600 dark:text-blue-400',          bg: 'bg-blue-100 dark:bg-blue-900/40' },
  pending: { icon: Clock,      color: 'text-amber-600 dark:text-amber-400',        bg: 'bg-amber-100 dark:bg-amber-900/40' },
};

function fmtDate(d: string | null) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function EtlPage() {
  const qc = useQueryClient();
  const { data: jobs = [], isLoading } = useQuery<ETLJobOut[]>({
    queryKey: ['etl', 'jobs'],
    queryFn: () => api.get('/etl/jobs'),
  });

  const trigger = useMutation({
    mutationFn: (name: string) => api.post<ETLJobOut>('/etl/trigger', { name }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['etl'] }),
  });

  const success = jobs.filter(j => j.status === 'success').length;
  const failed  = jobs.filter(j => j.status === 'failed').length;
  const totalRows = jobs.reduce((s, j) => s + (j.rows_processed ?? 0), 0);

  return (
    <DashboardLayout title="ETL Pipeline">
      <div className="space-y-6">
        {/* Summary strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Jobs', value: String(jobs.length), icon: Database, color: 'text-primary' },
            { label: 'Successful', value: String(success), icon: CheckCircle, color: 'text-emerald-600 dark:text-emerald-400' },
            { label: 'Failed', value: String(failed), icon: XCircle, color: 'text-destructive' },
            { label: 'Rows Processed', value: totalRows.toLocaleString('en-IN'), icon: Database, color: 'text-primary' },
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

        {/* Quick trigger */}
        <Card className="border bg-card/60">
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="text-sm font-semibold">Quick Trigger</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4 flex flex-wrap gap-2">
            {['Census Data Ingestion', 'NHM Health Data Sync', 'Agriculture Statistics Import', 'Real-time Rainfall API'].map(name => (
              <Button
                key={name}
                variant="outline"
                size="sm"
                disabled={trigger.isPending}
                onClick={() => trigger.mutate(name)}
                className="text-xs"
              >
                <RefreshCw className="w-3 h-3 mr-1" />
                {name}
              </Button>
            ))}
          </CardContent>
        </Card>

        {/* Job list */}
        <Card className="border bg-card/60">
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="text-sm font-semibold">ETL Job History</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4 overflow-x-auto">
            {isLoading ? (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-12 bg-muted rounded animate-pulse" />
                ))}
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground text-left">
                    <th className="pb-2 font-medium">Job Name</th>
                    <th className="pb-2 font-medium">Source</th>
                    <th className="pb-2 font-medium">Status</th>
                    <th className="pb-2 font-medium text-right">Rows</th>
                    <th className="pb-2 font-medium text-right">Completed</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map(j => {
                    const cfg = STATUS_CONFIG[j.status ?? 'pending'] ?? STATUS_CONFIG.pending;
                    const Icon = cfg.icon;
                    return (
                      <tr key={j.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="py-2 font-medium">{j.name}</td>
                        <td className="py-2 text-muted-foreground text-xs">{j.source}</td>
                        <td className="py-2">
                          <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${cfg.bg} ${cfg.color}`}>
                            <Icon className="w-3 h-3" />
                            {j.status}
                          </span>
                        </td>
                        <td className="py-2 text-right">{(j.rows_processed ?? 0).toLocaleString('en-IN')}</td>
                        <td className="py-2 text-right text-xs text-muted-foreground">{fmtDate(j.completed_at)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            {jobs.some(j => j.error_message) && (
              <div className="mt-4 space-y-2">
                <p className="text-xs font-semibold text-destructive uppercase tracking-wider">Errors</p>
                {jobs.filter(j => j.error_message).map(j => (
                  <div key={j.id} className="text-xs bg-destructive/10 text-destructive rounded p-2">
                    <span className="font-medium">{j.name}:</span> {j.error_message}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
