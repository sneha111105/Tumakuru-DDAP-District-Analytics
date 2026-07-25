import { BrainCircuit } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

export default function MlPage() {
  return (
    <DashboardLayout title="Machine Learning">
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-muted-foreground">
        <BrainCircuit className="w-10 h-10 opacity-30" />
        <p className="text-sm">Machine Learning module — coming soon</p>
      </div>
    </DashboardLayout>
  );
}
