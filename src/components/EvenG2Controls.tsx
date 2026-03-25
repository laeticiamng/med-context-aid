/**
 * UI controls for EVEN Realities G2 glasses connection and management.
 * Integrates with the useEvenG2 hook and follows shadcn/ui patterns.
 */

import { type UseEvenG2Return } from '@/hooks/use-even-g2';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { Glasses, Mic, MicOff, ChevronLeft, ChevronRight, Unplug, Zap } from 'lucide-react';

/** Props for the EvenG2Controls component. */
interface EvenG2ControlsProps {
  /** The useEvenG2 hook return value. */
  g2: UseEvenG2Return;
  /** Additional CSS classes. */
  className?: string;
  /** Compact mode shows only the connection button and LED indicator. */
  compact?: boolean;
}

/** Status LED color based on connection state. */
function getStatusColor(g2: UseEvenG2Return): string {
  if (g2.isConnected) return 'bg-green-500';
  if (g2.isReconnecting) return 'bg-orange-400 animate-pulse';
  if (g2.isConnecting) return 'bg-orange-400 animate-pulse';
  if (g2.connectionError) return 'bg-red-500';
  return 'bg-gray-400';
}

/** Status label for tooltip. */
function getStatusLabel(g2: UseEvenG2Return): string {
  if (g2.isConnected) return 'EVEN G2 connecte';
  if (g2.isReconnecting) return 'Reconnexion en cours...';
  if (g2.isConnecting) return 'Connexion en cours...';
  if (g2.connectionError) return `Erreur: ${g2.connectionError}`;
  return 'EVEN G2 deconnecte';
}

/**
 * Connection and control panel for EVEN G2 glasses.
 *
 * Compact mode (ListenPage toolbar):
 * - Connection button with LED indicator
 * - Page indicator and navigation (if connected + pages available)
 * - Urgency mode toggle
 *
 * Full mode (Settings):
 * - Everything in compact +
 * - Mic toggle
 * - Full page navigation controls
 */
export function EvenG2Controls({ g2, className, compact = false }: EvenG2ControlsProps) {
  // Don't render if Web Bluetooth is not supported and not connected via SDK
  if (!g2.isWebBluetoothSupported && !g2.isConnected) {
    return null;
  }

  return (
    <div className={cn('flex items-center gap-2', className)}>
      {/* Connection button + LED */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            size="sm"
            variant={g2.isConnected ? 'default' : 'outline'}
            className="gap-1.5 h-8 text-xs"
            onClick={g2.isConnected ? g2.disconnect : g2.connect}
            disabled={g2.isConnecting || g2.isReconnecting}
          >
            <span className={cn('h-2 w-2 rounded-full shrink-0', getStatusColor(g2))} />
            {g2.isConnected ? (
              <>
                <Unplug className="h-3.5 w-3.5" />
                {!compact && 'G2'}
              </>
            ) : (
              <>
                <Glasses className="h-3.5 w-3.5" />
                {!compact && (g2.isConnecting || g2.isReconnecting ? 'Connexion...' : 'EVEN G2')}
              </>
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{getStatusLabel(g2)}</p>
        </TooltipContent>
      </Tooltip>

      {/* Compact mode: page indicator + urgency toggle when connected */}
      {compact && g2.isConnected && (
        <>
          {g2.totalPages > 0 && (
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 font-mono">
              {g2.currentPage + 1}/{g2.totalPages}
            </Badge>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon"
                variant={g2.hudMode === 'urgent' ? 'default' : 'ghost'}
                className={cn('h-7 w-7', g2.hudMode === 'urgent' && 'bg-destructive hover:bg-destructive/90')}
                onClick={() => g2.setHudMode(g2.hudMode === 'urgent' ? 'full' : 'urgent')}
              >
                <Zap className="h-3.5 w-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{g2.hudMode === 'urgent' ? 'Mode urgence actif' : 'Activer mode urgence'}</p>
            </TooltipContent>
          </Tooltip>
        </>
      )}

      {/* Extended controls (only in non-compact mode when connected) */}
      {!compact && g2.isConnected && (
        <>
          {/* Mic toggle */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon"
                variant={g2.isG2MicActive ? 'default' : 'outline'}
                className="h-8 w-8"
                onClick={g2.isG2MicActive ? g2.stopG2Mic : g2.startG2Mic}
              >
                {g2.isG2MicActive ? (
                  <MicOff className="h-3.5 w-3.5" />
                ) : (
                  <Mic className="h-3.5 w-3.5" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{g2.isG2MicActive ? 'Desactiver micro G2' : 'Activer micro G2'}</p>
            </TooltipContent>
          </Tooltip>

          {/* Page navigation */}
          {g2.totalPages > 0 && (
            <div className="flex items-center gap-1">
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7"
                onClick={g2.prevPage}
                disabled={g2.currentPage === 0}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </Button>

              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 font-mono">
                {g2.currentPage + 1}/{g2.totalPages}
              </Badge>

              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7"
                onClick={g2.nextPage}
                disabled={g2.currentPage >= g2.totalPages - 1}
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          )}

          {/* Urgency mode toggle */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                variant={g2.hudMode === 'urgent' ? 'default' : 'outline'}
                className={cn('h-8 gap-1 text-xs', g2.hudMode === 'urgent' && 'bg-destructive hover:bg-destructive/90')}
                onClick={() => g2.setHudMode(g2.hudMode === 'urgent' ? 'full' : 'urgent')}
              >
                <Zap className="h-3.5 w-3.5" />
                {g2.hudMode === 'urgent' ? 'Urgence' : 'Complet'}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{g2.hudMode === 'urgent' ? 'Mode urgence: signes gravite + TTT uniquement' : 'Mode complet: toutes les sections'}</p>
            </TooltipContent>
          </Tooltip>
        </>
      )}
    </div>
  );
}
