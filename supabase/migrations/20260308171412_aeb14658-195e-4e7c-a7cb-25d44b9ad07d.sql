-- Fix: anonymous insert policies were RESTRICTIVE (need PERMISSIVE to allow inserts)

-- analytics_events
DROP POLICY IF EXISTS "Validated anonymous inserts on analytics_events" ON analytics_events;
CREATE POLICY "Permissive validated inserts on analytics_events"
ON analytics_events FOR INSERT TO anon, authenticated
WITH CHECK (
  page_path IS NOT NULL AND length(trim(page_path)) > 0
  AND event_type IS NOT NULL AND length(trim(event_type)) > 0
  AND length(event_type) < 100
  AND length(page_path) < 500
);

-- email_leads
DROP POLICY IF EXISTS "Validated anonymous inserts on email_leads" ON email_leads;
CREATE POLICY "Permissive validated inserts on email_leads"
ON email_leads FOR INSERT TO anon, authenticated
WITH CHECK (
  email IS NOT NULL AND length(trim(email)) > 5 AND email ~ '^[^@]+@[^@]+\.[^@]+$'
);

-- contact_messages
DROP POLICY IF EXISTS "Validated anonymous inserts on contact_messages" ON contact_messages;
CREATE POLICY "Permissive validated inserts on contact_messages"
ON contact_messages FOR INSERT TO anon, authenticated
WITH CHECK (
  name IS NOT NULL AND length(trim(name)) >= 2 AND length(name) <= 100
  AND email IS NOT NULL AND email ~ '^[^@]+@[^@]+\.[^@]+$'
  AND message IS NOT NULL AND length(trim(message)) >= 10 AND length(message) <= 5000
);

-- Fix admin SELECT policies too (also restrictive)
DROP POLICY IF EXISTS "Admins can read analytics_events" ON analytics_events;
CREATE POLICY "Admins can read analytics_events"
ON analytics_events FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can read email_leads" ON email_leads;
CREATE POLICY "Admins can read email_leads"
ON email_leads FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can read contact messages" ON contact_messages;
CREATE POLICY "Admins can read contact messages"
ON contact_messages FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'admin'));