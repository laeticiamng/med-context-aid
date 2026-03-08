
-- Drop existing permissive insert policies and replace with validated ones

-- email_leads: require valid email format
DROP POLICY IF EXISTS "Allow anonymous inserts on email_leads" ON email_leads;
CREATE POLICY "Validated anonymous inserts on email_leads"
ON email_leads FOR INSERT
WITH CHECK (
  email IS NOT NULL AND length(trim(email)) > 5 AND email ~ '^[^@]+@[^@]+\.[^@]+$'
);

-- analytics_events: require non-empty page_path and event_type with length limits
DROP POLICY IF EXISTS "Allow anonymous inserts" ON analytics_events;
CREATE POLICY "Validated anonymous inserts on analytics_events"
ON analytics_events FOR INSERT
WITH CHECK (
  page_path IS NOT NULL AND length(trim(page_path)) > 0
  AND event_type IS NOT NULL AND length(trim(event_type)) > 0
  AND length(event_type) < 100
  AND length(page_path) < 500
);

-- contact_messages: require valid fields with length constraints
DROP POLICY IF EXISTS "Anyone can submit contact" ON contact_messages;
CREATE POLICY "Validated anonymous inserts on contact_messages"
ON contact_messages FOR INSERT
WITH CHECK (
  name IS NOT NULL AND length(trim(name)) >= 2 AND length(name) <= 100
  AND email IS NOT NULL AND email ~ '^[^@]+@[^@]+\.[^@]+$'
  AND message IS NOT NULL AND length(trim(message)) >= 10 AND length(message) <= 5000
);
