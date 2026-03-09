import { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { getSetting } from '@/lib/db';
import { Mic, FileText, GraduationCap, History, Search, MoreHorizontal, Monitor, Settings, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlobalSearch } from './GlobalSearch';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const tabs = [
  { to: '/ecoute', label: 'Consultation', icon: Mic },
  { to: '/teleprompter', label: 'Réviser', icon: Monitor },
  { to: '/ecos', label: 'ECOS', icon: GraduationCap },
  { to: '/historique', label: 'Historique', icon: History },
] as const;

const moreItems = [
  { to: '/fiches', label: 'Fiches', icon: FileText },
  { to: '/sdd', label: 'Situations', icon: BookOpen },
  { to: '/parametres', label: 'Paramètres', icon: Settings },
] as const;

export function BottomTabs() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [hasRetentionAlert, setHasRetentionAlert] = useState(false);

  useEffect(() => {
    const check = async () => {
      const disabled = await getSetting('retention_alerts_disabled');
      if (disabled === 'true') { setHasRetentionAlert(false); return; }
      try {
        const raw = localStorage.getItem('admin_retention_alert');
        if (!raw) return;
        const { avgRetention, threshold, timestamp } = JSON.parse(raw);
        if (Date.now() - timestamp > 86_400_000) return;
        if (typeof avgRetention === 'number' && avgRetention < threshold) {
          // Check if user already dismissed this specific alert
          const dismissedTs = localStorage.getItem('retention_badge_dismissed_ts');
          if (dismissedTs && Number(dismissedTs) >= timestamp) return;
          setHasRetentionAlert(true);
        }
      } catch { /* ignore */ }
    };
    check();
  }, [location.pathname]);

  const moreActive = moreItems.some(m => location.pathname === m.to);

  const TabLink = ({ to, label, icon: Icon }: { to: string; label: string; icon: React.ElementType }) => {
    const active = location.pathname === to;
    return (
      <NavLink
        to={to}
        className={cn(
          'flex flex-col items-center gap-0.5 px-2 py-1 text-xs transition-colors min-w-0',
          active ? 'text-[hsl(var(--mc-tab-active))]' : 'text-[hsl(var(--mc-tab-inactive))]'
        )}
      >
        <Icon className="h-5 w-5" />
        <span className="truncate">{label}</span>
      </NavLink>
    );
  };

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="flex h-16 items-center justify-around px-1">
          {tabs.slice(0, 2).map(t => <TabLink key={t.to} {...t} />)}

          {/* Central search button */}
          <button
            onClick={() => setSearchOpen(true)}
            className="flex flex-col items-center gap-0.5 px-2 py-1 text-xs transition-colors text-primary"
            aria-label="Recherche globale"
          >
            <span className="h-9 w-9 rounded-full bg-primary text-primary-foreground shadow-md flex items-center justify-center">
              <Search className="h-5 w-5" />
            </span>
            <span className="truncate text-[10px] mt-[-2px]">Recherche</span>
          </button>

          {tabs.slice(2).map(t => <TabLink key={t.to} {...t} />)}

          {/* More dropdown */}
          <DropdownMenu onOpenChange={(open) => {
            if (open && hasRetentionAlert) {
              setHasRetentionAlert(false);
              try {
                const raw = localStorage.getItem('admin_retention_alert');
                if (raw) {
                  const { timestamp } = JSON.parse(raw);
                  localStorage.setItem('retention_badge_dismissed_ts', String(timestamp));
                }
              } catch { /* ignore */ }
            }
          }}>
            <DropdownMenuTrigger asChild>
              <button
                className={cn(
                  'relative flex flex-col items-center gap-0.5 px-2 py-1 text-xs transition-colors min-w-0',
                  moreActive ? 'text-[hsl(var(--mc-tab-active))]' : 'text-[hsl(var(--mc-tab-inactive))]'
                )}
                aria-label="Plus"
              >
                <MoreHorizontal className="h-5 w-5" />
                <span>Plus</span>
                {hasRetentionAlert && (
                  <span className="absolute top-0.5 right-1 h-2.5 w-2.5 rounded-full bg-destructive ring-2 ring-background animate-pulse" />
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="top" className="mb-2">
              {moreItems.map(({ to, label, icon: Icon }) => (
                <DropdownMenuItem
                  key={to}
                  onClick={() => navigate(to)}
                  className={cn(
                    'gap-2',
                    location.pathname === to && 'text-primary font-medium'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </nav>

      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
