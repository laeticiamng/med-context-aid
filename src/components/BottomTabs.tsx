import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Mic, FileText, Monitor, GraduationCap, Settings, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlobalSearch } from './GlobalSearch';

const tabs = [
  { to: '/', label: 'Écoute', icon: Mic },
  { to: '/fiches', label: 'Fiches', icon: FileText },
  { to: '/teleprompter', label: 'Téléprompteur', icon: Monitor },
  { to: '/ecos', label: 'ECOS', icon: GraduationCap },
  { to: '/parametres', label: 'Paramètres', icon: Settings },
] as const;

export function BottomTabs() {
  const location = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        {/* Floating search button */}
        <button
          onClick={() => setSearchOpen(true)}
          className="absolute -top-5 left-1/2 -translate-x-1/2 h-10 w-10 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
          aria-label="Recherche globale"
        >
          <Search className="h-5 w-5" />
        </button>

        <div className="flex h-16 items-center justify-around px-1">
          {tabs.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;
            return (
              <NavLink
                key={to}
                to={to}
                className={cn(
                  'flex flex-col items-center gap-0.5 px-2 py-1 text-xs transition-colors',
                  active
                    ? 'text-[hsl(var(--mc-tab-active))]'
                    : 'text-[hsl(var(--mc-tab-inactive))]'
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
