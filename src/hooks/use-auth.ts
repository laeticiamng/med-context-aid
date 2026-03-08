import { createContext, useContext, useEffect, useState, useCallback, ReactNode, createElement, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { syncAll, SyncStatus, SyncProgress, SyncSummary } from '@/lib/sync';
import type { User, Session } from '@supabase/supabase-js';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  syncStatus: SyncStatus;
  syncProgress: SyncProgress | null;
  lastSyncedAt: Date | null;
  signOut: () => Promise<void>;
  triggerSync: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  syncStatus: 'idle',
  syncProgress: null,
  lastSyncedAt: null,
  signOut: async () => {},
  triggerSync: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [syncProgress, setSyncProgress] = useState<SyncProgress | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const hasSyncedRef = useRef(false);

  const doSync = useCallback(async (userId: string) => {
    setSyncStatus('syncing');
    setSyncProgress(null);
    try {
      const summary = await syncAll(userId, (progress) => setSyncProgress(progress));
      setSyncStatus('success');
      setSyncProgress(null);
      setLastSyncedAt(new Date());
      
      const parts: string[] = [];
      if (summary.pushed > 0) parts.push(`${summary.pushed} envoyé${summary.pushed > 1 ? 's' : ''}`);
      if (summary.pulled > 0) parts.push(`${summary.pulled} reçu${summary.pulled > 1 ? 's' : ''}`);
      // Only show sync toast on internal pages, not on public pages
      const isPublicPage = ['/', '/sdd', '/mentions-legales', '/cgu', '/confidentialite', '/contact'].includes(window.location.pathname) || window.location.pathname.startsWith('/sdd/');
      if (!isPublicPage) {
        const msg = parts.length > 0
          ? `Données synchronisées — ${parts.join(', ')}`
          : 'Données synchronisées ✓';
        toast.success(msg);
      }
    } catch (err) {
      console.error('Sync error:', err);
      setSyncStatus('error');
      setSyncProgress(null);
      toast.error('Erreur de synchronisation');
    }
  }, []);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);

      if (event === 'SIGNED_IN' && session?.user && !hasSyncedRef.current) {
        hasSyncedRef.current = true;
        doSync(session.user.id);
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [doSync]);

  const signOut = useCallback(async () => {
    if (user) {
      try { await syncAll(user.id); } catch {}
    }
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    hasSyncedRef.current = false;
    setSyncStatus('idle');
    setSyncProgress(null);
  }, [user]);

  const triggerSync = useCallback(async () => {
    if (!user) return;
    await doSync(user.id);
  }, [user, doSync]);

  return createElement(
    AuthContext.Provider,
    { value: { user, session, loading, syncStatus, syncProgress, lastSyncedAt, signOut, triggerSync } },
    children
  );
}
