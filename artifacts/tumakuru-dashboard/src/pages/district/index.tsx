import { Map } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

export default function DistrictPage() {
  return (
    <DashboardLayout title="District Overview">
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-muted-foreground">
        <Map className="w-10 h-10 opacity-30" />
        <p className="text-sm">District Overview module — coming soon</p>
      </div>
    </DashboardLayout>
  );
}
