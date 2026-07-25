import { Building2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

export default function InfrastructurePage() {
  return (
    <DashboardLayout title="Infrastructure">
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-muted-foreground">
        <Building2 className="w-10 h-10 opacity-30" />
        <p className="text-sm">Infrastructure module — coming soon</p>
      </div>
    </DashboardLayout>
  );
}
