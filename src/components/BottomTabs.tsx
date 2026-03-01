import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Mic, FileText, Monitor, GraduationCap, History, Settings, Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GlobalSearch } from './GlobalSearch';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const tabs = [
  { to: '/', label: 'Écoute', icon: Mic },
  { to: '/fiches', label: 'Fiches', icon: FileText },
  { to: '/ecos', label: 'ECOS', icon: GraduationCap },
  { to: '/historique', label: 'Historique', icon: History },
] as const;

export function BottomTabs() {
  const location = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="flex h-16 items-center justify-around px-1">
          {/* First two tabs */}
          {tabs.slice(0, 2).map(({ to, label, icon: Icon }) => {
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

          {/* Central search button — no overlap, sits in the tab flow */}
          <button
            onClick={() => setSearchOpen(true)}
            className="flex flex-col items-center gap-0.5 px-2 py-1 text-xs transition-colors text-primary"
            aria-label="Recherche globale"
          >
            <span className="h-9 w-9 rounded-full bg-primary text-primary-foreground shadow-md flex items-center justify-center">
              <Search className="h-5 w-5" />
            </span>
          </button>

          {/* Last two tabs */}
          {tabs.slice(2).map(({ to, label, icon: Icon }) => {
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
