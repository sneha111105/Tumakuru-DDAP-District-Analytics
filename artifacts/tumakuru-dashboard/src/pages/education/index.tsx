import { GraduationCap } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

export default function EducationPage() {
  return (
    <DashboardLayout title="Education">
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-muted-foreground">
        <GraduationCap className="w-10 h-10 opacity-30" />
        <p className="text-sm">Education module — coming soon</p>
      </div>
    </DashboardLayout>
  );
}
