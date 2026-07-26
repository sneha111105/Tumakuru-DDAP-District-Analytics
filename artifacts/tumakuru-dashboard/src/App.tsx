import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter, Redirect } from 'wouter';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';

import Login    from '@/pages/login';
import Register from '@/pages/register';
import Dashboard from '@/pages/dashboard';

// Module pages
import DistrictPage     from '@/pages/district/index';
import EducationPage    from '@/pages/education/index';
import AgriculturePage  from '@/pages/agriculture/index';
import HealthcarePage   from '@/pages/healthcare/index';
import EmploymentPage   from '@/pages/employment/index';
import InfrastructurePage from '@/pages/infrastructure/index';
import EnvironmentPage  from '@/pages/environment/index';
import CrimePage        from '@/pages/crime/index';
import TourismPage      from '@/pages/tourism/index';
import SchemesPage      from '@/pages/schemes/index';
import EtlPage          from '@/pages/etl/index';
import MlPage           from '@/pages/ml/index';
import AiInsightsPage   from '@/pages/ai-insights/index';
import AboutPage        from '@/pages/about/index';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
});

function RootRedirect() {
  const { user, isLoading } = useAuth();
  if (isLoading) return <PageSpinner />;
  return <Redirect to={user ? '/dashboard' : '/login'} />;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <PageSpinner />;
  if (user) return <Redirect to="/dashboard" />;
  return <>{children}</>;
}

function PageSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={RootRedirect} />

      <Route path="/login">
        <PublicRoute><Login /></PublicRoute>
      </Route>
      <Route path="/register">
        <PublicRoute><Register /></PublicRoute>
      </Route>

      {/* Protected module routes */}
      {[
        ['/dashboard',      <Dashboard />],
        ['/district',       <DistrictPage />],
        ['/education',      <EducationPage />],
        ['/agriculture',    <AgriculturePage />],
        ['/healthcare',     <HealthcarePage />],
        ['/employment',     <EmploymentPage />],
        ['/infrastructure', <InfrastructurePage />],
        ['/environment',    <EnvironmentPage />],
        ['/crime',          <CrimePage />],
        ['/tourism',        <TourismPage />],
        ['/schemes',        <SchemesPage />],
        ['/etl',            <EtlPage />],
        ['/ml',             <MlPage />],
        ['/ai-insights',    <AiInsightsPage />],
        ['/about',          <AboutPage />],
      ].map(([path, page]) => (
        <Route key={path as string} path={path as string}>
          <ProtectedRoute>{page as React.ReactNode}</ProtectedRoute>
        </Route>
      ))}

      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
