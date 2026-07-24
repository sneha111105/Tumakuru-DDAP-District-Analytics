import { useLocation, Link } from 'wouter';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRegister } from '@workspace/api-client-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { LayoutDashboard, ArrowRight, BookOpen, Tractor, HeartPulse, Building2 } from 'lucide-react';

const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  full_name: z.string().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirm_password: z.string()
}).refine(data => data.password === data.confirm_password, {
  message: "Passwords do not match",
  path: ["confirm_password"]
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function Register() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { 
      email: '', 
      username: '', 
      full_name: '', 
      password: '', 
      confirm_password: '' 
    },
  });

  const registerMutation = useRegister();

  function onSubmit(data: RegisterFormValues) {
    const { confirm_password, ...apiData } = data;
    
    registerMutation.mutate({ data: apiData }, {
      onSuccess: (res) => {
        login(res);
        setLocation('/dashboard');
        toast({
          title: 'Account Created',
          description: 'Welcome to the Tumakuru District Development Analytics Platform.',
        });
      },
      onError: (error: any) => {
        toast({
          title: 'Registration Failed',
          description: error?.message || 'Could not create account. Please try again.',
          variant: 'destructive',
        });
      }
    });
  }

  return (
    <div className="min-h-[100dvh] w-full grid lg:grid-cols-2 bg-background">
      
      {/* Right Side - Abstract Visuals (Flipped from login for variety) */}
      <div className="hidden lg:flex flex-col relative overflow-hidden bg-card/50 border-l border-border/50 order-2">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-secondary/10 via-background to-background"></div>
        
        {/* Subtle grid map representation */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0B3D6B20_1px,transparent_1px),linear-gradient(to_bottom,#0B3D6B20_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_50%,#000_10%,transparent_100%)]"></div>
        
        <div className="relative z-10 flex flex-col p-12 h-full justify-center space-y-12">
          
          <div className="space-y-4 max-w-md">
            <h2 className="font-display text-3xl font-semibold tracking-tight">Key Tracking Domains</h2>
            <p className="text-muted-foreground leading-relaxed">
              The intelligence platform aggregates and normalizes metrics across critical district development sectors.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 max-w-lg">
            <div className="flex flex-col gap-3 p-5 rounded-xl bg-card border border-border shadow-sm">
              <BookOpen className="w-6 h-6 text-secondary" />
              <h3 className="font-medium text-foreground">Education</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">Enrollment rates, infrastructure readiness, and academic performance indexes.</p>
            </div>
            <div className="flex flex-col gap-3 p-5 rounded-xl bg-card border border-border shadow-sm">
              <Tractor className="w-6 h-6 text-secondary" />
              <h3 className="font-medium text-foreground">Agriculture</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">Crop yields, subsidy distributions, and soil health monitoring.</p>
            </div>
            <div className="flex flex-col gap-3 p-5 rounded-xl bg-card border border-border shadow-sm">
              <HeartPulse className="w-6 h-6 text-primary" />
              <h3 className="font-medium text-foreground">Healthcare</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">Clinic capacities, vaccination coverage, and public health telemetry.</p>
            </div>
            <div className="flex flex-col gap-3 p-5 rounded-xl bg-card border border-border shadow-sm">
              <Building2 className="w-6 h-6 text-primary" />
              <h3 className="font-medium text-foreground">Infrastructure</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">Roadworks tracking, water supply projects, and utility grid status.</p>
            </div>
          </div>
          
        </div>
      </div>

      {/* Left Side - Form */}
      <div className="flex flex-col justify-center px-8 py-12 sm:px-16 lg:px-24 z-10 relative order-1">
        <div className="mx-auto w-full max-w-sm space-y-8">
          
          <div className="flex flex-col space-y-2 text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-3 text-primary mb-4">
              <LayoutDashboard className="w-8 h-8 text-secondary" />
              <span className="font-display font-bold tracking-tight text-xl text-foreground lg:hidden">Tumakuru DDAP</span>
            </div>
            <h2 className="text-3xl font-display font-semibold tracking-tight">Request Access</h2>
            <p className="text-muted-foreground text-sm">
              Register for an official platform account.
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="full_name"
                  render={({ field }) => (
                    <FormItem className="col-span-2">
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g. John Doe" 
                          {...field} 
                          className="bg-card" 
                          data-testid="input-fullname"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Username</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="jdoe_gov" 
                          {...field} 
                          className="bg-card" 
                          data-testid="input-username"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input 
                          type="email" 
                          placeholder="jdoe@gov.in" 
                          {...field} 
                          className="bg-card" 
                          data-testid="input-email"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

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
                        data-testid="input-password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirm_password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm Password</FormLabel>
                    <FormControl>
                      <Input 
                        type="password" 
                        placeholder="••••••••" 
                        {...field} 
                        className="bg-card" 
                        data-testid="input-confirm-password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                className="w-full h-11 text-base font-medium shadow-sm hover-elevate-2 mt-2 transition-all"
                disabled={registerMutation.isPending}
                data-testid="button-submit-register"
              >
                {registerMutation.isPending ? (
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                    Creating account...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    Create Account
                    <ArrowRight className="w-4 h-4" />
                  </div>
                )}
              </Button>
            </form>
          </Form>

          <p className="text-center lg:text-left text-sm text-muted-foreground pt-4">
            Already have an account?{' '}
            <Link href="/login" className="font-medium text-secondary hover:text-secondary/80 hover:underline transition-colors">
              Sign in
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}
