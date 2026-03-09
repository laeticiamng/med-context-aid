import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { getAnalyticsConsent } from '@/components/CookieConsent';

// Generate a simple session ID (persists for the tab session)
function getSessionId(): string {
  let sid = sessionStorage.getItem('_a_sid');
  if (!sid) {
    sid = crypto.randomUUID();
    sessionStorage.setItem('_a_sid', sid);
  }
  return sid;
}

/** Track a custom event (conversion, click, etc.) */
export async function trackEvent(eventType: string, pagePath?: string) {
  if (!getAnalyticsConsent()) return;
  try {
    await supabase.from('analytics_events').insert({
      event_type: eventType,
      page_path: pagePath || window.location.pathname,
      referrer: document.referrer || null,
      user_agent: navigator.userAgent,
      screen_width: window.innerWidth,
      session_id: getSessionId(),
    });
  } catch {
    // Silently fail — analytics should never break the app
  }
}

/** Hook: automatically tracks pageviews on route change */
export function usePageviewTracker() {
  const location = useLocation();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    // Avoid double-tracking on same path
    if (location.pathname === lastPath.current) return;
    lastPath.current = location.pathname;

    trackEvent('pageview', location.pathname);
  }, [location.pathname]);
}
