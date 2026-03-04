import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from 'sonner';

/**
 * Reads cached retention data from localStorage (written by AdminPage)
 * and shows a persistent sonner toast on all pages when retention is low.
 */
export function RetentionAlert() {
  const location = useLocation();
  const shownRef = useRef(false);

  useEffect(() => {
    // Don't show on /admin (already has its own banner)
    if (location.pathname === '/admin') return;
    // Show only once per session
    if (shownRef.current) return;

    const raw = localStorage.getItem('admin_retention_alert');
    if (!raw) return;

    try {
      const { avgRetention, threshold, timestamp } = JSON.parse(raw);
      // Ignore stale data (older than 24h)
      if (Date.now() - timestamp > 86_400_000) return;
      if (typeof avgRetention === 'number' && avgRetention < threshold) {
        shownRef.current = true;
        toast.warning('Rétention faible', {
          description: `Le taux de rétention moyen (${avgRetention}%) est inférieur au seuil de ${threshold}%.`,
          duration: 10_000,
          id: 'retention-alert',
        });
      }
    } catch {
      // ignore malformed data
    }
  }, [location.pathname]);

  return null;
}
