
CREATE TABLE public.analytics_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL DEFAULT 'pageview',
  page_path text NOT NULL,
  referrer text,
  user_agent text,
  screen_width integer,
  country text,
  session_id text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- RLS: allow anonymous inserts, no reads from client
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anonymous inserts" ON public.analytics_events
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- Index for fast queries by date and path
CREATE INDEX idx_analytics_events_created_at ON public.analytics_events (created_at DESC);
CREATE INDEX idx_analytics_events_page_path ON public.analytics_events (page_path);
