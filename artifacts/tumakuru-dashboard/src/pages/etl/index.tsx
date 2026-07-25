import { Database } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

export default function EtlPage() {
  return (
    <DashboardLayout title="ETL Pipeline">
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-muted-foreground">
        <Database className="w-10 h-10 opacity-30" />
        <p className="text-sm">ETL Pipeline module — coming soon</p>
      </div>
    </DashboardLayout>
  );
}
