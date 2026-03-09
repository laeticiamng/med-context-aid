CREATE OR REPLACE FUNCTION public.check_analytics_rate_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  IF NEW.session_id IS NOT NULL AND (
    SELECT count(*) FROM public.analytics_events
    WHERE session_id = NEW.session_id
      AND created_at > now() - interval '1 hour'
  ) >= 60 THEN
    RAISE EXCEPTION 'Rate limit exceeded for analytics events';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER analytics_rate_limit
  BEFORE INSERT ON public.analytics_events
  FOR EACH ROW
  EXECUTE FUNCTION public.check_analytics_rate_limit();