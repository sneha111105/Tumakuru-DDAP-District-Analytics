import { useState } from 'react';
import { AppSidebar } from './AppSidebar';

interface DashboardLayoutProps {
  children: React.ReactNode;
  /** Page title shown in the top bar */
  title?: string;
  /** Optional breadcrumb node */
  breadcrumb?: React.ReactNode;
  /** Optional right-side actions */
  actions?: React.ReactNode;
}

export function DashboardLayout({ children, title, breadcrumb, actions }: DashboardLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AppSidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Top bar */}
        {(title || breadcrumb || actions) && (
          <header className="shrink-0 h-14 border-b bg-card/60 backdrop-blur-sm flex items-center px-6 gap-4">
            <div className="flex-1 min-w-0">
              {breadcrumb ?? (
                title && (
                  <h1 className="text-base font-semibold font-display truncate text-foreground">
                    {title}
                  </h1>
                )
              )}
            </div>
            {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
          </header>
        )}

        {/* Scrollable page content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
