import {
  GraduationCap, Wheat, HeartPulse, Briefcase,
  Building2, Leaf, ShieldAlert, Landmark, BarChart3,
  Database, BrainCircuit, Sparkles, Map,
  TrendingUp, Users, Activity,
} from 'lucide-react';
import { Link } from 'wouter';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';

const MODULES = [
  { label: 'District Overview', href: '/district',      icon: Map,          color: 'text-blue-400',   bg: 'bg-blue-400/10'   },
  { label: 'Education',         href: '/education',     icon: GraduationCap,color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
  { label: 'Agriculture',       href: '/agriculture',   icon: Wheat,        color: 'text-green-400',  bg: 'bg-green-400/10'  },
  { label: 'Healthcare',        href: '/healthcare',    icon: HeartPulse,   color: 'text-rose-400',   bg: 'bg-rose-400/10'   },
  { label: 'Employment',        href: '/employment',    icon: Briefcase,    color: 'text-amber-400',  bg: 'bg-amber-400/10'  },
  { label: 'Infrastructure',    href: '/infrastructure',icon: Building2,    color: 'text-sky-400',    bg: 'bg-sky-400/10'    },
  { label: 'Environment',       href: '/environment',   icon: Leaf,         color: 'text-emerald-400',bg: 'bg-emerald-400/10'},
  { label: 'Crime',             href: '/crime',         icon: ShieldAlert,  color: 'text-red-400',    bg: 'bg-red-400/10'    },
  { label: 'Tourism',           href: '/tourism',       icon: Landmark,     color: 'text-violet-400', bg: 'bg-violet-400/10' },
  { label: 'Gov. Schemes',      href: '/schemes',       icon: BarChart3,    color: 'text-teal-400',   bg: 'bg-teal-400/10'   },
  { label: 'ETL Pipeline',      href: '/etl',           icon: Database,     color: 'text-orange-400', bg: 'bg-orange-400/10' },
  { label: 'Machine Learning',  href: '/ml',            icon: BrainCircuit, color: 'text-pink-400',   bg: 'bg-pink-400/10'   },
  { label: 'AI Insights',       href: '/ai-insights',   icon: Sparkles,     color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
];

const STAT_CARDS = [
  { label: 'Total Population',  value: '3.24M',  icon: Users,       sub: 'Across 10 taluks' },
  { label: 'Avg. Literacy Rate',value: '76.8%',  icon: TrendingUp,  sub: '2021 census data' },
  { label: 'Active Modules',    value: '13',     icon: Activity,    sub: 'KPIs being tracked' },
];

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <DashboardLayout title="Dashboard">
      {/* Welcome banner */}
      <div className="mb-8">
        <h2 className="text-2xl font-display font-semibold text-foreground">
          Welcome back, {user?.full_name || user?.username}
        </h2>
        <p className="text-muted-foreground mt-1">
          Tumakuru District Development Analytics Platform · {new Date().toLocaleDateString('en-IN', { dateStyle: 'long' })}
        </p>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {STAT_CARDS.map(({ label, value, icon: Icon, sub }) => (
          <Card key={label} className="border bg-card/60">
            <CardHeader className="flex flex-row items-center justify-between pb-1 pt-4 px-5">
              <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
              <Icon className="w-4 h-4 text-primary" />
            </CardHeader>
            <CardContent className="px-5 pb-4">
              <p className="text-2xl font-bold font-display text-foreground">{value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Module grid */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-3">
          Modules
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {MODULES.map(({ label, href, icon: Icon, color, bg }) => (
            <Link
              key={href}
              href={href}
              className="group flex flex-col items-start gap-3 rounded-xl border bg-card/60 p-4
                         hover:bg-card hover:border-primary/40 hover:shadow-sm
                         transition-all duration-150"
            >
              <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center`}>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
              <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors leading-tight">
                {label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
