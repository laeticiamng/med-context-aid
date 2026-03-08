import { useEffect } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation, Navigate } from "react-router-dom";
import { BottomTabs } from './components/BottomTabs';

import { AuthProvider, useAuth } from './hooks/use-auth';
import { applyTheme } from './lib/themes';
import { getSetting } from './lib/db';
import LandingPage from './pages/LandingPage';
import ListenPage from './pages/ListenPage';
import FichesPage from './pages/FichesPage';
import TeleprompterPage from './pages/TeleprompterPage';
import EcosPage from './pages/EcosPage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';
import AuthPage from './pages/AuthPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import NotFound from "./pages/NotFound";
import AdminPage from "./pages/AdminPage";
import SddPublicPage from "./pages/SddPublicPage";
import SddIndexPage from "./pages/SddIndexPage";
import MentionsLegalesPage from "./pages/MentionsLegalesPage";
import CguPage from "./pages/CguPage";
import ConfidentialitePage from "./pages/ConfidentialitePage";
import ContactPage from "./pages/ContactPage";
import { Loader2 } from 'lucide-react';
import { usePageviewTracker } from './hooks/use-analytics';
import { RetentionAlert } from './components/RetentionAlert';

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}

function AppShell() {
  usePageviewTracker();
  const location = useLocation();
  const isLanding = location.pathname === '/';
  const isPublic = ['/', '/auth', '/reset-password', '/sdd', '/mentions-legales', '/cgu', '/confidentialite', '/contact'].includes(location.pathname) || location.pathname.startsWith('/sdd/');

  return (
    <>
      {/* DisclaimerModal removed — merged into OnboardingTutorial */}
      {!isPublic && <RetentionAlert />}
      <div className={`flex flex-col min-h-screen ${isPublic ? '' : 'pb-16'}`}>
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
          <Route path="/admin" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />
          <Route path="/settings" element={<Navigate to="/parametres" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        {!isPublic && <BottomTabs />}
      </div>
    </>
  );
}

const App = () => {
  useEffect(() => {
    getSetting('theme').then(t => applyTheme((t as any) || 'glasses'));
  }, []);

  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AuthProvider>
              <AppShell />
            </AuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
};

export default App;
