import { useEffect } from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { BottomTabs } from './components/BottomTabs';
import { DisclaimerModal } from './components/DisclaimerModal';
import { applyTheme } from './lib/themes';
import { getSetting } from './lib/db';
import ListenPage from './pages/ListenPage';
import FichesPage from './pages/FichesPage';
import TeleprompterPage from './pages/TeleprompterPage';
import EcosPage from './pages/EcosPage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    getSetting('theme').then(t => applyTheme((t as any) || 'glasses'));
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <DisclaimerModal />
        <BrowserRouter>
          <div className="flex flex-col min-h-screen pb-16">
            <Routes>
              <Route path="/" element={<ListenPage />} />
              <Route path="/fiches" element={<FichesPage />} />
              <Route path="/teleprompter" element={<TeleprompterPage />} />
              <Route path="/ecos" element={<EcosPage />} />
              <Route path="/historique" element={<HistoryPage />} />
              <Route path="/parametres" element={<SettingsPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <BottomTabs />
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
