import { useQuery } from '@tanstack/react-query';
import { BrainCircuit, CheckCircle, Target, Layers } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { api, type MLModelOut, type MLPredictionOut } from '@/lib/api';

const MODULE_COLORS: Record<string, string> = {
  agriculture: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-400',
  education:   'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-400',
  healthcare:  'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-400',
  employment:  'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-400',
  crime:       'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-400',
  tourism:     'bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-400',
  environment: 'bg-lime-100 text-lime-800 dark:bg-lime-900/40 dark:text-lime-400',
  schemes:     'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-400',
};

export default function MLPage() {
  const { data: models = [] } = useQuery<MLModelOut[]>({
    queryKey: ['ml', 'models'],
    queryFn: () => api.get('/ml/models'),
  });
  const { data: predictions = [] } = useQuery<MLPredictionOut[]>({
    queryKey: ['ml', 'predictions'],
    queryFn: () => api.get('/ml/predictions'),
  });

  const activeModels = models.filter(m => m.is_active);
  const avgAccuracy = activeModels.length
    ? (activeModels.reduce((s, m) => s + (m.accuracy ?? 0), 0) / activeModels.length * 100).toFixed(1)
    : '—';

  const accuracyData = models.map(m => ({
    name: m.name.replace(' Predictor', '').replace(' Forecaster', '').replace(' Estimator', '').replace(' Detector', ''),
    accuracy: m.accuracy ? +(m.accuracy * 100).toFixed(1) : 0,
    module: m.module,
  }));

  return (
    <DashboardLayout title="Machine Learning">
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Models', value: String(models.length), icon: BrainCircuit },
            { label: 'Active Models', value: String(activeModels.length), icon: CheckCircle },
            { label: 'Avg Accuracy', value: `${avgAccuracy}%`, icon: Target },
            { label: 'Predictions', value: String(predictions.length), icon: Layers },
          ].map(({ label, value, icon: Icon }) => (
            <Card key={label} className="bg-card/60 border">
              <CardHeader className="flex flex-row items-center justify-between pb-1 pt-4 px-5">
                <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
                <Icon className="w-4 h-4 text-primary" />
              </CardHeader>
              <CardContent className="px-5 pb-4">
                <p className="text-2xl font-bold font-display">{value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border bg-card/60">
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="text-sm font-semibold">Model Accuracy Comparison</CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={accuracyData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis type="number" domain={[70, 100]} tick={{ fontSize: 10 }} unit="%" />
                <YAxis type="category" dataKey="name" width={160} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => `${v}%`} />
                <Bar dataKey="accuracy" name="Accuracy %" fill="hsl(209 81% 40%)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border bg-card/60">
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="text-sm font-semibold">Registered ML Models</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-muted-foreground text-left">
                  <th className="pb-2 font-medium">Model</th>
                  <th className="pb-2 font-medium">Module</th>
                  <th className="pb-2 font-medium">Algorithm</th>
                  <th className="pb-2 font-medium">Version</th>
                  <th className="pb-2 font-medium text-right">Accuracy</th>
                  <th className="pb-2 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {models.map(m => (
                  <tr key={m.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="py-2 font-medium">{m.name}</td>
                    <td className="py-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${MODULE_COLORS[m.module ?? ''] ?? 'bg-muted text-muted-foreground'}`}>
                        {m.module}
                      </span>
                    </td>
                    <td className="py-2 text-muted-foreground text-xs">{m.algorithm}</td>
                    <td className="py-2 text-xs text-muted-foreground">{m.version}</td>
                    <td className="py-2 text-right font-medium">
                      {m.accuracy ? `${(m.accuracy * 100).toFixed(1)}%` : '—'}
                    </td>
                    <td className="py-2 text-right">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${m.is_active ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-400' : 'bg-muted text-muted-foreground'}`}>
                        {m.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {predictions.length > 0 && (
          <Card className="border bg-card/60">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-sm font-semibold">Recent Predictions (2025 Forecast)</CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground text-left">
                    <th className="pb-2 font-medium">Prediction Type</th>
                    <th className="pb-2 font-medium text-right">Year</th>
                    <th className="pb-2 font-medium text-right">Value</th>
                    <th className="pb-2 font-medium text-right">Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {predictions.map(p => (
                    <tr key={p.id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="py-2 font-medium capitalize">{p.prediction_type?.replace(/_/g, ' ')}</td>
                      <td className="py-2 text-right">{p.year}</td>
                      <td className="py-2 text-right text-primary font-semibold">
                        {p.predicted_value?.toLocaleString('en-IN', { maximumFractionDigits: 2 }) ?? '—'}
                      </td>
                      <td className="py-2 text-right">
                        {p.confidence ? `${(p.confidence * 100).toFixed(1)}%` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
