-- Add admin-only SELECT on email_leads
CREATE POLICY "Admins can read email_leads"
ON public.email_leads
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Add admin-only SELECT on analytics_events
CREATE POLICY "Admins can read analytics_events"
ON public.analytics_events
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));