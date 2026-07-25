import { Landmark } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

export default function TourismPage() {
  return (
    <DashboardLayout title="Tourism">
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-muted-foreground">
        <Landmark className="w-10 h-10 opacity-30" />
        <p className="text-sm">Tourism module — coming soon</p>
      </div>
    </DashboardLayout>
  );
}
