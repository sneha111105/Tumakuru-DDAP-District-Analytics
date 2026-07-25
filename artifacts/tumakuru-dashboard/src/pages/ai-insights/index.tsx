import { Sparkles } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

export default function AiInsightsPage() {
  return (
    <DashboardLayout title="AI Insights">
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-muted-foreground">
        <Sparkles className="w-10 h-10 opacity-30" />
        <p className="text-sm">AI Insights module — coming soon</p>
      </div>
    </DashboardLayout>
  );
}
