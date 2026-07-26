import { Link, useLocation } from 'wouter';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Map,
  GraduationCap,
  Wheat,
  HeartPulse,
  Briefcase,
  Building2,
  Leaf,
  ShieldAlert,
  Landmark,
  BarChart3,
  Database,
  BrainCircuit,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  LogOut,
  User as UserIcon,
  Info,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

// ── Nav config ──────────────────────────────────────────────────────────────

const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard',         href: '/dashboard',    icon: LayoutDashboard },
      { label: 'District Overview', href: '/district',     icon: Map },
    ],
  },
  {
    label: 'Modules',
    items: [
      { label: 'Education',         href: '/education',    icon: GraduationCap },
      { label: 'Agriculture',       href: '/agriculture',  icon: Wheat },
      { label: 'Healthcare',        href: '/healthcare',   icon: HeartPulse },
      { label: 'Employment',        href: '/employment',   icon: Briefcase },
      { label: 'Infrastructure',    href: '/infrastructure',icon: Building2 },
      { label: 'Environment',       href: '/environment',  icon: Leaf },
      { label: 'Crime',             href: '/crime',        icon: ShieldAlert },
      { label: 'Tourism',           href: '/tourism',      icon: Landmark },
      { label: 'Gov. Schemes',      href: '/schemes',      icon: BarChart3 },
    ],
  },
  {
    label: 'Analytics',
    items: [
      { label: 'ETL Pipeline',      href: '/etl',          icon: Database },
      { label: 'Machine Learning',  href: '/ml',           icon: BrainCircuit },
      { label: 'AI Insights',       href: '/ai-insights',  icon: Sparkles },
    ],
  },
  {
    label: 'Platform',
    items: [
      { label: 'About',             href: '/about',        icon: Info },
    ],
  },
];

// ── Types ────────────────────────────────────────────────────────────────────

interface AppSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

// ── Component ────────────────────────────────────────────────────────────────

export function AppSidebar({ collapsed, onToggle }: AppSidebarProps) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const isActive = (href: string) =>
    href === '/dashboard' ? location === href : location.startsWith(href);

  return (
    <aside
      className={cn(
        'flex flex-col h-screen bg-sidebar border-r border-sidebar-border',
        'transition-[width] duration-200 ease-in-out shrink-0',
        collapsed ? 'w-[60px]' : 'w-[220px]',
      )}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-3 border-b border-sidebar-border shrink-0 overflow-hidden">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
            <LayoutDashboard className="w-4 h-4 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-semibold font-display leading-tight truncate text-sidebar-foreground">
                Tumakuru DDAP
              </p>
              <p className="text-[10px] text-sidebar-foreground/50 truncate uppercase tracking-wider">
                District Analytics
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2 space-y-4">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            {!collapsed && (
              <p className="text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/40 px-2 mb-1">
                {section.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.items.map(({ label, href, icon: Icon }) => {
                const active = isActive(href);
                return (
                  <li key={href}>
                    {collapsed ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Link
                            href={href}
                            className={cn(
                              'flex items-center justify-center w-9 h-9 rounded-md mx-auto transition-colors',
                              active
                                ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                                : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                            )}
                          >
                            <Icon className="w-4 h-4" />
                          </Link>
                        </TooltipTrigger>
                        <TooltipContent side="right">{label}</TooltipContent>
                      </Tooltip>
                    ) : (
                      <Link
                        href={href}
                        className={cn(
                          'flex items-center gap-2.5 px-2 h-9 rounded-md transition-colors text-sm',
                          active
                            ? 'bg-sidebar-primary text-sidebar-primary-foreground font-medium'
                            : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                        )}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{label}</span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer: user + collapse toggle */}
      <div className="shrink-0 border-t border-sidebar-border p-2 space-y-1">
        {/* User row */}
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center justify-center w-9 h-9 rounded-md mx-auto bg-sidebar-accent">
                <UserIcon className="w-4 h-4 text-sidebar-accent-foreground" />
              </div>
            </TooltipTrigger>
            <TooltipContent side="right">{user?.username} ({user?.role})</TooltipContent>
          </Tooltip>
        ) : (
          <div className="flex items-center gap-2 px-2 py-1.5 rounded-md bg-sidebar-accent overflow-hidden">
            <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <UserIcon className="w-3.5 h-3.5 text-primary" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-sidebar-accent-foreground truncate">{user?.username}</p>
              <p className="text-[10px] text-sidebar-foreground/50 truncate capitalize">{user?.role}</p>
            </div>
            <button
              onClick={() => logout()}
              className="shrink-0 text-sidebar-foreground/40 hover:text-destructive transition-colors"
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Collapse toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          className={cn(
            'w-full h-8 text-sidebar-foreground/50 hover:text-sidebar-foreground hover:bg-sidebar-accent',
            collapsed ? 'justify-center px-0' : 'justify-end pr-2',
          )}
        >
          {collapsed
            ? <ChevronRight className="w-4 h-4" />
            : <><span className="text-xs mr-1">Collapse</span><ChevronLeft className="w-4 h-4" /></>
          }
        </Button>
      </div>
    </aside>
  );
}
