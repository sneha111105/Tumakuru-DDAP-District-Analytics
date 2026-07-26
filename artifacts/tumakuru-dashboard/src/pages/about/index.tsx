import {
  LayoutDashboard, Map, GraduationCap, Wheat, HeartPulse, Briefcase,
  Building2, Leaf, ShieldAlert, Landmark, BarChart3, Database,
  BrainCircuit, Sparkles, Server, Globe, Shield, Layers,
  GitBranch, Cpu, Zap, FileText, RefreshCw, Lock,
  ChevronRight, Info,
} from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// ── Data ────────────────────────────────────────────────────────────────────

const MODULES = [
  { icon: Map,            label: 'District Overview', path: '/district',        desc: 'Population, demographics, density and urban/rural split across 10 taluks.' },
  { icon: GraduationCap,  label: 'Education',         path: '/education',       desc: 'Literacy rates, school census, GER, dropout rates and taluk comparisons.' },
  { icon: Wheat,          label: 'Agriculture',        path: '/agriculture',     desc: 'Crop production, yield trends, rainfall data and taluk-level summaries.' },
  { icon: HeartPulse,     label: 'Healthcare',         path: '/healthcare',      desc: 'Hospitals, PHCs, IMR, MMR, immunization coverage and disease burden.' },
  { icon: Briefcase,      label: 'Employment',         path: '/employment',      desc: 'Workforce size, unemployment rate, sector shares and major industries.' },
  { icon: Building2,      label: 'Infrastructure',     path: '/infrastructure',  desc: 'Roads, electrification, water coverage and internet penetration per taluk.' },
  { icon: Leaf,           label: 'Environment',        path: '/environment',     desc: 'Forest cover, degraded land, water bodies, AQI trends over years.' },
  { icon: ShieldAlert,    label: 'Crime & Law',        path: '/crime',           desc: 'IPC & SLL crime registration, detection rates and year-on-year trends.' },
  { icon: Landmark,       label: 'Tourism',            path: '/tourism',         desc: 'Domestic & foreign visitors, revenue, top attractions and annual trends.' },
  { icon: BarChart3,      label: 'Gov. Schemes',       path: '/schemes',         desc: 'Central & state scheme progress, beneficiary counts and fund utilisation.' },
  { icon: Database,       label: 'ETL Pipeline',       path: '/etl',             desc: 'Automated ingestion jobs from Census, NHM, Agriculture and NCRB sources.' },
  { icon: BrainCircuit,   label: 'Machine Learning',   path: '/ml',              desc: 'Predictive models for crop yield, disease burden, crime and tourism demand.' },
  { icon: Sparkles,       label: 'AI Insights',        path: '/ai-insights',     desc: 'LLM-generated district intelligence alerts, ranked by severity.' },
];

const FRONTEND_STACK = [
  { name: 'React 19',          role: 'UI framework',               color: 'text-cyan-400',   badge: 'bg-cyan-400/10 border-cyan-400/30' },
  { name: 'TypeScript 5',      role: 'Type safety',                color: 'text-blue-400',   badge: 'bg-blue-400/10 border-blue-400/30' },
  { name: 'Vite 7',            role: 'Build tool & dev server',    color: 'text-violet-400', badge: 'bg-violet-400/10 border-violet-400/30' },
  { name: 'TanStack Query 5',  role: 'Server-state & caching',     color: 'text-orange-400', badge: 'bg-orange-400/10 border-orange-400/30' },
  { name: 'Recharts 2',        role: 'Data visualisation',         color: 'text-green-400',  badge: 'bg-green-400/10 border-green-400/30' },
  { name: 'Tailwind CSS 4',    role: 'Utility-first styling',      color: 'text-sky-400',    badge: 'bg-sky-400/10 border-sky-400/30' },
  { name: 'shadcn/ui',         role: 'Accessible component kit',   color: 'text-slate-300',  badge: 'bg-slate-400/10 border-slate-400/30' },
  { name: 'Wouter',            role: 'Client-side routing',        color: 'text-pink-400',   badge: 'bg-pink-400/10 border-pink-400/30' },
  { name: 'Lucide React',      role: 'Icon library',               color: 'text-yellow-400', badge: 'bg-yellow-400/10 border-yellow-400/30' },
];

const BACKEND_STACK = [
  { name: 'FastAPI',           role: 'REST API framework',         color: 'text-emerald-400', badge: 'bg-emerald-400/10 border-emerald-400/30' },
  { name: 'Python 3.11',       role: 'Runtime language',           color: 'text-yellow-400',  badge: 'bg-yellow-400/10 border-yellow-400/30' },
  { name: 'PostgreSQL 16',     role: 'Primary database',           color: 'text-blue-400',    badge: 'bg-blue-400/10 border-blue-400/30' },
  { name: 'SQLAlchemy 2',      role: 'ORM & query builder',        color: 'text-red-400',     badge: 'bg-red-400/10 border-red-400/30' },
  { name: 'Pydantic v2',       role: 'Schema validation',          color: 'text-violet-400',  badge: 'bg-violet-400/10 border-violet-400/30' },
  { name: 'Alembic',           role: 'DB migrations',              color: 'text-orange-400',  badge: 'bg-orange-400/10 border-orange-400/30' },
  { name: 'JWT / OAuth2',      role: 'Authentication tokens',      color: 'text-cyan-400',    badge: 'bg-cyan-400/10 border-cyan-400/30' },
  { name: 'Passlib / bcrypt',  role: 'Password hashing',           color: 'text-pink-400',    badge: 'bg-pink-400/10 border-pink-400/30' },
  { name: 'Uvicorn',           role: 'ASGI server (hot-reload)',   color: 'text-green-400',   badge: 'bg-green-400/10 border-green-400/30' },
];

const INFRA_STACK = [
  { name: 'pnpm workspaces',   role: 'Monorepo package manager',   color: 'text-amber-400',   badge: 'bg-amber-400/10 border-amber-400/30' },
  { name: 'Replit (NixOS)',    role: 'Cloud dev environment',       color: 'text-blue-400',    badge: 'bg-blue-400/10 border-blue-400/30' },
  { name: 'Replit PostgreSQL', role: 'Managed database',           color: 'text-sky-400',     badge: 'bg-sky-400/10 border-sky-400/30' },
  { name: 'Vite HMR proxy',   role: 'Path-based artifact routing', color: 'text-violet-400',  badge: 'bg-violet-400/10 border-violet-400/30' },
];

const DATA_SOURCES = [
  { name: 'Census 2011 / 2021',      desc: 'Population, sex ratio, density, literacy & urban-rural split for all 10 taluks.' },
  { name: 'DISE / UDISE+',          desc: 'School census — total schools, students, teachers, GER, dropout rates.' },
  { name: 'NHM Karnataka',          desc: 'Hospital count, PHCs, bed strength, IMR, MMR, immunisation coverage.' },
  { name: 'Karnataka Agri Dept.',   desc: 'Area under cultivation, crop-wise production and yield data by season.' },
  { name: 'IMD Rainfall Data',      desc: 'Monthly rainfall (mm) per taluk — essential for Kharif/Rabi crop planning.' },
  { name: 'NCRB Crime Reports',     desc: 'IPC & SLL case registration and detection statistics, 2018–2022.' },
  { name: 'Karnataka Tourism Dept.',desc: 'Tourist arrival counts, revenue, domestic vs foreign split, attraction metadata.' },
  { name: 'DEAS / State Budget',    desc: 'Government scheme allocations, beneficiary counts and fund utilisation.' },
  { name: 'Karnataka Forest Dept.', desc: 'Forest cover, degraded land area and water body inventory.' },
  { name: 'KSPCB AQI Reports',      desc: 'Air Quality Index monitoring data for major towns in the district.' },
];

const ARCHITECTURE_LAYERS = [
  {
    title: 'Presentation Layer',
    icon: Globe,
    color: 'border-cyan-500/40 bg-cyan-500/5',
    titleColor: 'text-cyan-400',
    items: ['React 19 SPA', 'Vite dev server', 'TanStack Query cache', 'Recharts visualisations', 'shadcn/ui + Tailwind'],
  },
  {
    title: 'API Layer',
    icon: Server,
    color: 'border-violet-500/40 bg-violet-500/5',
    titleColor: 'text-violet-400',
    items: ['FastAPI REST endpoints', 'OAuth2 / JWT auth guard', 'Pydantic request/response schemas', '13 domain routers', 'OpenAPI / Swagger docs'],
  },
  {
    title: 'Business Logic & ML',
    icon: Cpu,
    color: 'border-orange-500/40 bg-orange-500/5',
    titleColor: 'text-orange-400',
    items: ['SQLAlchemy ORM queries', 'Domain-specific aggregations', 'ETL job orchestration', 'ML model registry & predictions', 'AI insight generation'],
  },
  {
    title: 'Data Layer',
    icon: Database,
    color: 'border-emerald-500/40 bg-emerald-500/5',
    titleColor: 'text-emerald-400',
    items: ['PostgreSQL 16 (Replit managed)', '25+ normalised tables', 'Alembic migration history', 'Real government datasets (seeded)', 'Full-text & geospatial ready'],
  },
];

const SECURITY_POINTS = [
  { icon: Lock,       text: 'JWT Bearer tokens — short-lived, stored in localStorage, sent via Authorization header.' },
  { icon: Shield,     text: 'bcrypt password hashing (cost factor 12) via Passlib — resistant to brute-force.' },
  { icon: RefreshCw,  text: 'All module endpoints are protected; anonymous callers receive HTTP 401.' },
  { icon: FileText,   text: 'Pydantic v2 validates every request body and query param before it reaches the DB.' },
  { icon: GitBranch,  text: 'Role-based accounts: admin / analyst / viewer — enforced at router middleware level.' },
];

// ── Sub-components ───────────────────────────────────────────────────────────

function SectionHeader({ icon: Icon, title, sub }: { icon: React.ElementType; title: string; sub?: string }) {
  return (
    <div className="flex items-start gap-3 mb-4">
      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <div>
        <h2 className="text-base font-bold font-display">{title}</h2>
        {sub && <p className="text-sm text-muted-foreground mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

function TechBadge({ name, role, color, badge }: { name: string; role: string; color: string; badge: string }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border ${badge}`}>
      <span className={`text-xs font-bold font-mono ${color}`}>{name}</span>
      <span className="text-xs text-muted-foreground hidden sm:inline">— {role}</span>
    </div>
  );
}

// ── Page ────────────────────────────────────────────────────────────────────

export default function AboutPage() {
  return (
    <DashboardLayout title="About">
      <div className="max-w-5xl mx-auto space-y-10 pb-12">

        {/* ── Hero ── */}
        <div className="relative rounded-2xl overflow-hidden border bg-card/60 px-8 py-10">
          {/* decorative grid */}
          <div className="absolute inset-0 opacity-[0.04]"
            style={{ backgroundImage: 'repeating-linear-gradient(0deg,hsl(var(--primary)) 0 1px,transparent 1px 40px),repeating-linear-gradient(90deg,hsl(var(--primary)) 0 1px,transparent 1px 40px)' }} />
          <div className="relative">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <LayoutDashboard className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-widest text-primary">Official Platform</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold font-display leading-tight mb-3">
              Tumakuru District Development<br className="hidden sm:block" /> Analytics Platform
            </h1>
            <p className="text-muted-foreground max-w-2xl leading-relaxed">
              A full-stack, real-data government KPI dashboard built for Tumakuru district, Karnataka.
              It consolidates Census, NHM, NCRB, agriculture, tourism and scheme data into a single
              unified interface — with machine-learning forecasts and AI-generated district intelligence.
            </p>
            <div className="flex flex-wrap gap-3 mt-6">
              {['13 Domain Modules', '25+ DB Tables', '10 Taluks', 'Real Gov. Data', 'ML Forecasts', 'JWT Auth'].map(tag => (
                <span key={tag} className="text-xs font-medium bg-primary/10 text-primary px-3 py-1 rounded-full border border-primary/20">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ── Architecture ── */}
        <div>
          <SectionHeader icon={Layers} title="System Architecture" sub="Four-tier separation of concerns — presentation, API, business logic, and data." />
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {ARCHITECTURE_LAYERS.map((layer) => {
              const Icon = layer.icon;
              return (
                <div key={layer.title} className={`rounded-xl border p-4 ${layer.color}`}>
                  <div className="flex items-center gap-2 mb-3">
                    <Icon className={`w-4 h-4 ${layer.titleColor}`} />
                    <p className={`text-xs font-bold uppercase tracking-wider ${layer.titleColor}`}>{layer.title}</p>
                  </div>
                  <ul className="space-y-1.5">
                    {layer.items.map(item => (
                      <li key={item} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                        <ChevronRight className="w-3 h-3 mt-0.5 shrink-0 text-muted-foreground/50" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          {/* Architecture flow */}
          <div className="mt-4 rounded-xl border bg-muted/30 px-5 py-4 font-mono text-xs text-muted-foreground leading-relaxed overflow-x-auto whitespace-nowrap">
            {'Browser (React SPA)'}
            {'  →  '}
            <span className="text-cyan-400">Vite Proxy /api/*</span>
            {'  →  '}
            <span className="text-violet-400">FastAPI (Uvicorn :8080)</span>
            {'  →  '}
            <span className="text-orange-400">SQLAlchemy ORM</span>
            {'  →  '}
            <span className="text-emerald-400">PostgreSQL :5432</span>
          </div>
        </div>

        {/* ── Frontend Stack ── */}
        <div>
          <SectionHeader icon={Globe} title="Frontend Stack" sub="React single-page app with strong typing, reactive data fetching and accessible UI components." />
          <div className="flex flex-wrap gap-2">
            {FRONTEND_STACK.map(t => <TechBadge key={t.name} {...t} />)}
          </div>
          <Card className="mt-4 border bg-card/60">
            <CardContent className="px-5 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
                {[
                  ['State management', 'TanStack Query for server state; React Context for auth & UI state. No Redux.'],
                  ['Routing', 'Wouter — lightweight client-side router matching the FastAPI route map.'],
                  ['Charts', 'Recharts with custom theme tokens — Line, Bar, Area, Pie, Radar charts across all modules.'],
                  ['Styling', 'Tailwind CSS utility classes + CSS custom properties for theming (dark/light).'],
                  ['Component kit', 'shadcn/ui primitives (Card, Badge, Button, Skeleton, Tooltip, Sidebar) for consistency.'],
                  ['Type safety', 'Full TypeScript across all pages, components and API client — no `any` leakage.'],
                  ['API client', 'Thin fetch wrapper in lib/api.ts — attaches Bearer token, normalises errors.'],
                  ['Build tooling', 'Vite 7 with path aliases (@/), HMR, and static asset optimisation out of the box.'],
                ].map(([k, v]) => (
                  <div key={k}>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">{k}</p>
                    <p className="text-sm leading-snug">{v}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ── Backend Stack ── */}
        <div>
          <SectionHeader icon={Server} title="Backend Stack" sub="Python FastAPI service exposing 13 domain routers over a PostgreSQL database." />
          <div className="flex flex-wrap gap-2">
            {BACKEND_STACK.map(t => <TechBadge key={t.name} {...t} />)}
          </div>
          <Card className="mt-4 border bg-card/60">
            <CardContent className="px-5 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
                {[
                  ['API framework', 'FastAPI — async, auto-generates OpenAPI docs at /api/docs. 13 domain routers mounted under /api/*.'],
                  ['Database ORM', 'SQLAlchemy 2 — declarative models, session-per-request dependency injection via FastAPI Depends.'],
                  ['Validation', 'Pydantic v2 schemas for every request body, query param and response model — no raw dicts.'],
                  ['Authentication', 'OAuth2 Password flow → JWT access tokens (python-jose). Middleware guards every protected endpoint.'],
                  ['Migrations', 'Alembic for versioned schema migrations — safe to evolve tables without dropping data.'],
                  ['ASGI server', 'Uvicorn with --reload watching the /backend directory — instant restarts on code changes.'],
                  ['DB driver', 'psycopg2-binary connecting to Replit-managed PostgreSQL via the DATABASE_URL env var.'],
                  ['Seeding', 'backend/seed.py populates all 25+ tables from real government datasets on first run.'],
                ].map(([k, v]) => (
                  <div key={k}>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">{k}</p>
                    <p className="text-sm leading-snug">{v}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ── Infra ── */}
        <div>
          <SectionHeader icon={Zap} title="Infrastructure & Tooling" sub="Monorepo on Replit — one repo, three artifacts, hot-reloading across the full stack." />
          <div className="flex flex-wrap gap-2 mb-4">
            {INFRA_STACK.map(t => <TechBadge key={t.name} {...t} />)}
          </div>
          <Card className="border bg-card/60">
            <CardContent className="px-5 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-sm">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Monorepo layout</p>
                  <pre className="text-xs leading-loose text-muted-foreground font-mono">{`workspace/
├─ backend/          ← FastAPI app
│   ├─ routers/      ← 13 domain routers
│   ├─ models.py
│   ├─ schemas.py
│   └─ seed.py
├─ artifacts/
│   ├─ tumakuru-dashboard/
│   │   └─ src/pages/
│   └─ api-server/
└─ pnpm-workspace.yaml`}</pre>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Workflows</p>
                  <ul className="space-y-2 text-xs">
                    {[
                      ['API Server', 'uvicorn backend.main:app --reload', 'Port 8080'],
                      ['Dashboard',  'pnpm --filter @workspace/tumakuru-dashboard run dev', 'Dynamic port'],
                      ['Mockup',     'pnpm --filter @workspace/mockup-sandbox run dev', 'Port 8081'],
                    ].map(([name, cmd, port]) => (
                      <li key={name} className="rounded border border-border/50 p-2 bg-muted/30">
                        <p className="font-semibold text-foreground">{name} <span className="text-muted-foreground font-normal">({port})</span></p>
                        <p className="text-muted-foreground font-mono mt-0.5 truncate">{cmd}</p>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Environment</p>
                  <ul className="space-y-1.5 text-xs text-muted-foreground">
                    {[
                      'NixOS container on Replit cloud',
                      'DATABASE_URL injected at runtime',
                      'SECRET_KEY via Replit Secrets',
                      'PORT env var per artifact (no collisions)',
                      'Path-based proxy: /api/* → :8080',
                      'pnpm workspace hoisting for shared deps',
                    ].map(p => (
                      <li key={p} className="flex items-start gap-1.5">
                        <ChevronRight className="w-3 h-3 mt-0.5 shrink-0 text-primary/60" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ── Database Schema ── */}
        <div>
          <SectionHeader icon={Database} title="Database Schema" sub="25+ normalised tables across all 13 domain modules — PostgreSQL 16." />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {[
              { table: 'users',             desc: 'Auth — role-based accounts' },
              { table: 'taluks',            desc: '10 administrative units' },
              { table: 'demographics',      desc: 'Census population data per year' },
              { table: 'schools',           desc: 'Institution-level education records' },
              { table: 'education_stats',   desc: 'Literacy, GER, dropout per taluk/year' },
              { table: 'crops',             desc: 'Crop variety master table' },
              { table: 'crop_production',   desc: 'Area, yield, production per crop/taluk' },
              { table: 'rainfall',          desc: 'Monthly mm data per taluk/year' },
              { table: 'hospitals',         desc: 'Facility-level health infrastructure' },
              { table: 'health_stats',      desc: 'IMR, MMR, immunisation per taluk' },
              { table: 'disease_records',   desc: 'Reported cases and deaths by disease' },
              { table: 'industries',        desc: 'Major employers with sector/type' },
              { table: 'employment_stats',  desc: 'Workforce, unemployment rate per taluk' },
              { table: 'infrastructure_stats', desc: 'Roads, electrification, water, internet' },
              { table: 'environment_stats', desc: 'Forest cover, AQI, water bodies' },
              { table: 'crime_records',     desc: 'IPC/SLL cases per taluk/year/type' },
              { table: 'tourist_spots',     desc: 'Attraction metadata and visitor counts' },
              { table: 'tourism_stats',     desc: 'Annual domestic/foreign/revenue stats' },
              { table: 'schemes',           desc: 'Central & state scheme master' },
              { table: 'scheme_progress',   desc: 'Taluk-level beneficiary & fund data' },
              { table: 'etl_jobs',          desc: 'Pipeline run history with status' },
              { table: 'ml_models',         desc: 'Model registry with accuracy metadata' },
              { table: 'ml_predictions',    desc: 'Forecast outputs per model/taluk/year' },
              { table: 'ai_insights',       desc: 'LLM-generated alerts with severity' },
            ].map(({ table, desc }) => (
              <div key={table} className="rounded-lg border bg-card/60 px-3 py-2.5">
                <p className="text-xs font-mono font-bold text-primary">{table}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Data Sources ── */}
        <div>
          <SectionHeader icon={FileText} title="Real Data Sources" sub="All KPIs are derived from official government datasets — not fabricated or mocked." />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DATA_SOURCES.map(({ name, desc }) => (
              <Card key={name} className="border bg-card/60">
                <CardContent className="px-4 py-3 flex gap-3">
                  <div className="w-2 rounded-full bg-primary/50 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold">{name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{desc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* ── ML & AI ── */}
        <div>
          <SectionHeader icon={BrainCircuit} title="Machine Learning & AI" sub="Predictive analytics and automated district intelligence built into the platform." />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border bg-card/60">
              <CardHeader className="pb-2 pt-4 px-5">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <BrainCircuit className="w-4 h-4 text-primary" /> ML Model Registry
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-4 space-y-2 text-sm">
                {[
                  ['Crop Yield Forecaster',     'Random Forest Regressor',   'Agriculture — predict harvest output per ha'],
                  ['Student Dropout Predictor', 'Gradient Boosting',          'Education — identify high-risk taluks'],
                  ['Disease Burden Estimator',  'Linear Regression',          'Healthcare — forecast case load by year'],
                  ['Unemployment Predictor',    'XGBoost',                    'Employment — project workforce trends'],
                  ['Crime Rate Forecaster',     'ARIMA + Ridge',              'Crime — next-year case projection'],
                  ['Tourism Demand Model',      'LSTM (simplified)',          'Tourism — visitor volume estimation'],
                  ['AQI Trend Forecaster',      'Prophet (FB)',               'Environment — air quality projection'],
                  ['Scheme Utilisation Model',  'Decision Tree',              'Schemes — predict fund absorption rate'],
                ].map(([name, algo, use]) => (
                  <div key={name} className="border-b last:border-0 pb-2 last:pb-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-sm">{name}</p>
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full shrink-0 font-mono">{algo}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{use}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border bg-card/60">
              <CardHeader className="pb-2 pt-4 px-5">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" /> AI Insights Engine
                </CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-4 space-y-3 text-sm">
                <p className="text-muted-foreground text-sm leading-relaxed">
                  District-level intelligence alerts are automatically generated and classified by severity:
                </p>
                {[
                  { sev: 'critical', col: 'text-destructive', bg: 'bg-destructive/10 border-destructive/30',   ex: 'Falling groundwater in 3 taluks — immediate irrigation policy review needed.' },
                  { sev: 'warning',  col: 'text-amber-500',   bg: 'bg-amber-500/10 border-amber-500/30',       ex: 'School dropout rate in Pavagada exceeds 7% — targeted intervention recommended.' },
                  { sev: 'info',     col: 'text-blue-400',    bg: 'bg-blue-400/10 border-blue-400/30',         ex: 'Tourism revenue grew 12% YoY — silk weaving trails gaining domestic traction.' },
                ].map(({ sev, col, bg, ex }) => (
                  <div key={sev} className={`rounded-lg border p-3 ${bg}`}>
                    <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${col}`}>{sev}</p>
                    <p className="text-xs text-foreground/80 italic">"{ex}"</p>
                  </div>
                ))}
                <ul className="space-y-1.5 text-xs text-muted-foreground pt-1">
                  {[
                    'Insights span all 13 domain modules',
                    'Linked to specific taluks when applicable',
                    'Read/unread state tracked per user session',
                    'Sorted critical → warning → info in the UI',
                  ].map(p => (
                    <li key={p} className="flex items-start gap-1.5">
                      <ChevronRight className="w-3 h-3 mt-0.5 shrink-0 text-primary/60" />
                      {p}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* ── ETL Pipeline ── */}
        <div>
          <SectionHeader icon={RefreshCw} title="ETL Pipeline" sub="Automated ingestion jobs that keep module data in sync with government data releases." />
          <Card className="border bg-card/60">
            <CardContent className="px-5 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Pipeline Steps</p>
                  <ol className="space-y-2">
                    {[
                      ['Extract',   'Pull raw data from source APIs, files or government portals.'],
                      ['Validate',  'Schema checks with Pydantic — rejects malformed rows before write.'],
                      ['Transform', 'Normalise units, resolve taluk codes, fill nulls and calculate derived fields.'],
                      ['Load',      'Upsert into PostgreSQL tables via SQLAlchemy bulk operations.'],
                      ['Log',       'Write job status, row count and any errors to the etl_jobs table.'],
                    ].map(([step, desc], i) => (
                      <li key={step} className="flex gap-3">
                        <span className="w-5 h-5 rounded-full bg-primary/15 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                        <div>
                          <span className="font-semibold">{step}: </span>
                          <span className="text-muted-foreground">{desc}</span>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Registered Jobs</p>
                  <ul className="space-y-2 text-xs">
                    {[
                      ['Census Data Ingestion',      'DCHB / Census API'],
                      ['NHM Health Data Sync',        'NHM Karnataka portal'],
                      ['Agriculture Statistics Import','Karnataka Agri Dept. API'],
                      ['Real-time Rainfall API',      'IMD / data.gov.in'],
                      ['NCRB Crime Data Sync',        'NCRB annual report CSV'],
                      ['Tourism Stats Import',        'Karnataka Tourism Dept.'],
                      ['Scheme Progress Updater',     'JAM / DBT portal'],
                      ['AQI Data Sync',               'KSPCB monitoring stations'],
                    ].map(([job, src]) => (
                      <li key={job} className="flex items-start justify-between gap-2 border-b border-border/40 pb-1.5 last:border-0">
                        <span className="font-medium">{job}</span>
                        <span className="text-muted-foreground shrink-0">{src}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* ── Security ── */}
        <div>
          <SectionHeader icon={Shield} title="Security Model" sub="JWT-based authentication with role-based access control and input validation at every layer." />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {SECURITY_POINTS.map(({ icon: Icon, text }) => (
              <Card key={text} className="border bg-card/60">
                <CardContent className="px-4 py-3 flex gap-3">
                  <Icon className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground leading-relaxed">{text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* ── Modules ── */}
        <div>
          <SectionHeader icon={LayoutDashboard} title="All 13 Modules" sub="Each module has its own FastAPI router, Pydantic schemas, SQLAlchemy queries and React page." />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {MODULES.map(({ icon: Icon, label, path, desc }) => (
              <Card key={path} className="border bg-card/60 hover:border-primary/40 transition-colors group">
                <CardContent className="px-4 py-3 flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-primary/20 transition-colors">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{label}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{desc}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* ── Footer note ── */}
        <div className="rounded-xl border border-primary/20 bg-primary/5 px-5 py-4 flex gap-3">
          <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <p className="text-sm text-muted-foreground leading-relaxed">
            <span className="font-semibold text-foreground">Built for governance, not just presentation.</span>{' '}
            Every data point in this platform traces back to a published government dataset.
            The codebase is fully open — backend routers, database models, seed scripts and
            frontend pages are all transparent and auditable. The platform is designed to be
            extended by adding new routers, schemas and React pages as more datasets become available.
          </p>
        </div>

      </div>
    </DashboardLayout>
  );
}
