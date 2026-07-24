import { useLocation, Link } from 'wouter';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLogin } from '@workspace/api-client-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Shield, Activity, Map as MapIcon, LayoutDashboard, ArrowRight } from 'lucide-react';

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function Login() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
  });

  const loginMutation = useLogin();

  function onSubmit(data: LoginFormValues) {
    loginMutation.mutate({ data }, {
      onSuccess: (res) => {
        login(res);
        setLocation('/dashboard');
      },
      onError: (error: any) => {
        toast({
          title: 'Authentication Failed',
          description: error?.message || 'Invalid credentials or system error.',
          variant: 'destructive',
        });
      }
    });
  }

  return (
    <div className="min-h-[100dvh] w-full grid lg:grid-cols-2 bg-background">
      {/* Left Side - Abstract Civic Visual */}
      <div className="hidden lg:flex flex-col relative overflow-hidden bg-card/50 border-r border-border/50">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background"></div>
        
        {/* Abstract Map Grid overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0E7C7B15_1px,transparent_1px),linear-gradient(to_bottom,#0E7C7B15_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,#000_10%,transparent_100%)]"></div>
        
        <div className="relative z-10 flex flex-col p-12 h-full justify-between">
          <div className="flex items-center gap-3 text-primary">
            <LayoutDashboard className="w-8 h-8 text-secondary" />
            <span className="font-display font-bold tracking-tight text-2xl text-foreground">Tumakuru DDAP</span>
          </div>

          <div className="max-w-md space-y-6">
            <div className="inline-flex items-center rounded-full border border-secondary/30 bg-secondary/10 px-3 py-1 text-sm font-medium text-secondary backdrop-blur-sm">
              <span className="flex h-2 w-2 rounded-full bg-secondary mr-2"></span>
              Secure System Access
            </div>
            <h1 className="font-display text-4xl lg:text-5xl font-semibold leading-tight text-foreground">
              District Development <br/> Analytics Platform
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed">
              Monitoring development KPIs across education, agriculture, healthcare, employment, and infrastructure for the Tumakuru district.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-lg mt-8">
            <div className="flex items-start gap-4 p-4 rounded-xl bg-card border border-border shadow-sm">
              <Shield className="w-6 h-6 text-secondary shrink-0 mt-0.5" />
              <div>
                <h3 className="font-medium text-foreground mb-1">Official Use Only</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">Restricted access for authorized district officials and analysts.</p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-4 rounded-xl bg-card border border-border shadow-sm">
              <Activity className="w-6 h-6 text-primary shrink-0 mt-0.5" />
              <div>
                <h3 className="font-medium text-foreground mb-1">Live Intelligence</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">Real-time telemetry and reporting on civic initiatives.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex flex-col justify-center px-8 py-12 sm:px-16 lg:px-24 z-10 relative">
        <div className="mx-auto w-full max-w-sm space-y-8">
          
          <div className="flex flex-col space-y-2 text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-3 text-primary mb-4 lg:hidden">
              <LayoutDashboard className="w-8 h-8 text-secondary" />
            </div>
            <h2 className="text-3xl font-display font-semibold tracking-tight">Sign in</h2>
            <p className="text-muted-foreground text-sm">
              Enter your credentials to access the platform.
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="e.g. jdoe_gov" 
                        {...field} 
                        className="bg-card" 
                        autoComplete="username" 
                        data-testid="input-username"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input 
                        type="password" 
                        placeholder="••••••••" 
                        {...field} 
                        className="bg-card" 
                        autoComplete="current-password"
                        data-testid="input-password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="w-full h-11 text-base font-medium shadow-sm hover-elevate-2 mt-4 transition-all"
                disabled={loginMutation.isPending}
                data-testid="button-submit-login"
              >
                {loginMutation.isPending ? (
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                    Authenticating...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    Access Dashboard
                    <ArrowRight className="w-4 h-4" />
                  </div>
                )}
              </Button>
            </form>
          </Form>

          <p className="text-center lg:text-left text-sm text-muted-foreground pt-4">
            Need an account?{' '}
            <Link href="/register" className="font-medium text-secondary hover:text-secondary/80 hover:underline transition-colors">
              Request access
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}
