import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, LogOut, ShieldCheck, User as UserIcon } from 'lucide-react';
import { Link } from 'wouter';

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <header className="sticky top-0 z-10 border-b bg-card/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <LayoutDashboard className="w-6 h-6 text-secondary" />
            <span className="font-display font-bold tracking-tight">Tumakuru DDAP</span>
            <div className="hidden sm:flex items-center gap-2 ml-4 pl-4 border-l border-border h-6">
              <span className="text-xs font-medium px-2 py-1 rounded-md bg-primary/10 text-primary uppercase tracking-wider">
                Control Center
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground mr-2">
              <UserIcon className="w-4 h-4" />
              <span data-testid="text-username">{user?.username}</span>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => logout()}
              className="gap-2"
              data-testid="button-logout"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center gap-4 p-6 rounded-xl border bg-card/50 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-secondary" />
            </div>
            <div>
              <h1 className="text-2xl font-display font-semibold">Welcome back, {user?.full_name || user?.username}</h1>
              <p className="text-muted-foreground mt-1">
                You are authenticated as <span className="font-medium text-foreground">{user?.role}</span>.
                The full dashboard features are currently under construction.
              </p>
            </div>
          </div>
          
          <div className="grid sm:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 rounded-xl border border-dashed bg-muted/30 flex items-center justify-center text-muted-foreground text-sm">
                Module Placeholder
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
