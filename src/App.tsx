import { useEffect, Suspense } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { BottomTabs } from './components/BottomTabs';
import { ErrorBoundary } from './components/ErrorBoundary';

import { AuthProvider, useAuth } from './hooks/use-auth';
import { applyTheme } from './lib/themes';
import { getSetting } from './lib/db';
import { Loader2 } from 'lucide-react';
import { usePageviewTracker } from './hooks/use-analytics';
import { RetentionAlert } from './components/RetentionAlert';
import { CookieConsent } from './components/CookieConsent';
import { useIsAdmin } from './hooks/use-admin';
import { lazyWithRetry } from './lib/lazy-with-retry';

// Eager: landing + auth (critical path)
import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';

// Lazy with retry: all other routes (auto-retry + reload on chunk load failure)
const ListenPage = lazyWithRetry(() => import('./pages/ListenPage'));
const FichesPage = lazyWithRetry(() => import('./pages/FichesPage'));
const TeleprompterPage = lazyWithRetry(() => import('./pages/TeleprompterPage'));
const EcosPage = lazyWithRetry(() => import('./pages/EcosPage'));
const HistoryPage = lazyWithRetry(() => import('./pages/HistoryPage'));
const SettingsPage = lazyWithRetry(() => import('./pages/SettingsPage'));
const ResetPasswordPage = lazyWithRetry(() => import('./pages/ResetPasswordPage'));
const NotFound = lazyWithRetry(() => import('./pages/NotFound'));
const AdminPage = lazyWithRetry(() => import('./pages/AdminPage'));
const SddPublicPage = lazyWithRetry(() => import('./pages/SddPublicPage'));
const SddIndexPage = lazyWithRetry(() => import('./pages/SddIndexPage'));
const MentionsLegalesPage = lazyWithRetry(() => import('./pages/MentionsLegalesPage'));
const CguPage = lazyWithRetry(() => import('./pages/CguPage'));
const ConfidentialitePage = lazyWithRetry(() => import('./pages/ConfidentialitePage'));
const ContactPage = lazyWithRetry(() => import('./pages/ContactPage'));

const queryClient = new QueryClient();

function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const { isAdmin, loading: adminLoading } = useIsAdmin();
  if (authLoading || adminLoading) return <PageLoader />;
  if (!user) return <Navigate to="/auth" replace />;
  if (!isAdmin) return <Navigate to="/ecoute" replace />;
  return <>{children}</>;
}

function AppShell() {
  usePageviewTracker();
  const location = useLocation();
  const isPublic = ['/', '/auth', '/reset-password', '/sdd', '/mentions-legales', '/cgu', '/confidentialite', '/contact'].includes(location.pathname) || location.pathname.startsWith('/sdd/');

  return (
    <>
      {!isPublic && <RetentionAlert />}
      <div className={`flex flex-col min-h-screen ${isPublic ? '' : 'pb-16'}`}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/sdd" element={<SddIndexPage />} />
            <Route path="/sdd/:id" element={<SddPublicPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/mentions-legales" element={<MentionsLegalesPage />} />
            <Route path="/cgu" element={<CguPage />} />
            <Route path="/confidentialite" element={<ConfidentialitePage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/ecoute" element={<ProtectedRoute><ListenPage /></ProtectedRoute>} />
            <Route path="/fiches" element={<ProtectedRoute><FichesPage /></ProtectedRoute>} />
            <Route path="/teleprompter" element={<ProtectedRoute><TeleprompterPage /></ProtectedRoute>} />
            <Route path="/ecos" element={<ProtectedRoute><EcosPage /></ProtectedRoute>} />
            <Route path="/historique" element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
            <Route path="/parametres" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
            <Route path="/admin" element={<AdminRoute><AdminPage /></AdminRoute>} />
            <Route path="/settings" element={<Navigate to="/parametres" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        {!isPublic && <BottomTabs />}
        <CookieConsent />
      </div>
    </>
  );
}

const App = () => {
  useEffect(() => {
    getSetting('theme').then(t => applyTheme((t as any) || 'medical'));
  }, []);

  return (
    <ErrorBoundary>
      <HelmetProvider>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
              <AuthProvider>
                <AppShell />
              </AuthProvider>
            </BrowserRouter>
          </TooltipProvider>
        </QueryClientProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
};

export default App;
