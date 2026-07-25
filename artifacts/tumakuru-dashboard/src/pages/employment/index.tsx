import { Briefcase } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

export default function EmploymentPage() {
  return (
    <DashboardLayout title="Employment">
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-muted-foreground">
        <Briefcase className="w-10 h-10 opacity-30" />
        <p className="text-sm">Employment module — coming soon</p>
      </div>
    </DashboardLayout>
  );
}
