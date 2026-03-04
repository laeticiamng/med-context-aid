import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { getSetting } from '@/lib/db';

/**
 * Reads cached retention data from localStorage (written by AdminPage)
 * and shows a persistent sonner toast on all pages when retention is low.
 * Respects the user setting 'retention_alerts_disabled'.
 */
export function RetentionAlert() {
  const location = useLocation();
  const navigate = useNavigate();
  const shownRef = useRef(false);

  useEffect(() => {
    if (location.pathname === '/admin') return;
    if (shownRef.current) return;

    const checkAndShow = async () => {
      const disabled = await getSetting('retention_alerts_disabled');
      if (disabled === 'true') return;

      const raw = localStorage.getItem('admin_retention_alert');
    if (!raw) return;

    try {
      const { avgRetention, threshold, timestamp } = JSON.parse(raw);
      if (Date.now() - timestamp > 86_400_000) return;
      if (typeof avgRetention === 'number' && avgRetention < threshold) {
        shownRef.current = true;
        toast.warning('Rétention faible', {
          description: `Le taux de rétention moyen (${avgRetention}%) est inférieur au seuil de ${threshold}%.`,
          duration: 30_000,
          id: 'retention-alert',
          closeButton: true,
          action: {
            label: 'Voir le dashboard',
            onClick: () => navigate('/admin'),
          },
        });
      }
      } catch {
        // ignore malformed data
      }
    };

    checkAndShow();
  }, [location.pathname, navigate]);

  return null;
}
