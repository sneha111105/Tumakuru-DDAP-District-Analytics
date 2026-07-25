import { BarChart3 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';

export default function SchemesPage() {
  return (
    <DashboardLayout title="Government Schemes">
      <div className="flex flex-col items-center justify-center h-64 gap-3 text-muted-foreground">
        <BarChart3 className="w-10 h-10 opacity-30" />
        <p className="text-sm">Government Schemes module — coming soon</p>
      </div>
    </DashboardLayout>
  );
}
