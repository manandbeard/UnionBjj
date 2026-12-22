import { type ReactNode, useEffect, useRef } from 'react';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { ClerkProvider, SignIn, SignUp, Show, useClerk, useUser } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import KioskPage from '@/pages/kiosk';
import CoachPage from '@/pages/coach';
import { Redirect, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 20_000, retry: 1, refetchOnWindowFocus: false } },
});
const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');
const clerkPubKey = publishableKeyFromHost(window.location.hostname, import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const clerkAppearance = {
  theme: shadcn,
  cssLayerName: 'clerk',
  logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  variables: {
    colorPrimary: '#226fe0',
    colorText: '#172951',
    colorBackground: '#ffffff',
    borderRadius: '4px',
    fontFamily: "'DM Sans', sans-serif",
  },
  elements: {
    cardBox: 'bg-white w-[440px] max-w-full border border-[#dce2eb] shadow-xl',
    headerTitle: 'text-[#172951] font-extrabold',
    headerSubtitle: 'text-[#586780]',
    formButtonPrimary: 'bg-[#226fe0] hover:bg-[#1c5fc5]',
  },
};

function ClerkQueryClientCacheInvalidator() {
  const { user, isLoaded } = useUser();
  const client = useQueryClient();
  const previousUser = useRef<string | null | undefined>(undefined);
  const userId = user?.id;
  useEffect(() => {
    if (!isLoaded) return;
    if (previousUser.current !== undefined && previousUser.current !== userId) client.clear();
    previousUser.current = userId;
  }, [userId, isLoaded, client]);
  return null;
}

function CoachRoute() {
  const { isLoaded, isSignedIn } = useUser();
  const { signOut } = useClerk();
  if (!isLoaded) return <main className="desk"><div className="desk-main"><div className="loading-state">Checking coach access…</div></div></main>;
  if (!isSignedIn) return <Redirect to={`${basePath}/sign-in`} />;
  void signOut;
  return <Show when="signed-in"><CoachPage /></Show>;
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function Router() {
  return <RoutedErrorBoundary>
    <Switch>
      <Route path="/" component={KioskPage} />
      <Route path="/coach" component={CoachRoute} />
      <Route path="/sign-in/*?" component={() => <main className="min-h-[100dvh] flex items-center justify-center bg-[#e6eaf0] p-5"><SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} /></main>} />
      <Route path="/sign-up/*?" component={() => <main className="min-h-[100dvh] flex items-center justify-center bg-[#e6eaf0] p-5"><SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} /></main>} />
      <Route component={NotFound} />
    </Switch>
  </RoutedErrorBoundary>;
}

function App() {
  return <ClerkProvider publishableKey={clerkPubKey} proxyUrl={clerkProxyUrl} appearance={clerkAppearance}>
    <QueryClientProvider client={queryClient}>
      <ClerkQueryClientCacheInvalidator />
      <TooltipProvider>
        <WouterRouter base={basePath}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  </ClerkProvider>;
}

export default App;
