import { Leaf } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

export default function EnvironmentPage() {
  return (
    <DashboardLayout title="Environment">
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-muted-foreground">
        <Leaf className="w-10 h-10 opacity-30" />
        <p className="text-sm">Environment module — coming soon</p>
      </div>
    </DashboardLayout>
  );
}
