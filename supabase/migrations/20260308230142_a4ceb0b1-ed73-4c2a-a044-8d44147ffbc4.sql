
-- Fix CRITICAL: Convert all user-facing RESTRICTIVE policies to PERMISSIVE
-- Currently ALL policies are RESTRICTIVE, which means NO rows are accessible.

-- === user_fiches ===
DROP POLICY IF EXISTS "Users manage own fiches" ON public.user_fiches;
CREATE POLICY "Users manage own fiches" ON public.user_fiches
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- === user_sessions ===
DROP POLICY IF EXISTS "Users manage own sessions" ON public.user_sessions;
CREATE POLICY "Users manage own sessions" ON public.user_sessions
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- === user_sdd_progress ===
DROP POLICY IF EXISTS "Users manage own sdd progress" ON public.user_sdd_progress;
CREATE POLICY "Users manage own sdd progress" ON public.user_sdd_progress
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- === user_training_sessions ===
DROP POLICY IF EXISTS "Users manage own training" ON public.user_training_sessions;
CREATE POLICY "Users manage own training" ON public.user_training_sessions
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- === communication_scores (read own + insert own) ===
DROP POLICY IF EXISTS "Users can read own scores" ON public.communication_scores;
CREATE POLICY "Users can read own scores" ON public.communication_scores
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can insert own scores" ON public.communication_scores;
CREATE POLICY "Users can insert own scores" ON public.communication_scores
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- === ecos_rules (public read) ===
DROP POLICY IF EXISTS "Anyone can read ECOS rules" ON public.ecos_rules;
CREATE POLICY "Anyone can read ECOS rules" ON public.ecos_rules
  FOR SELECT TO anon, authenticated
  USING (true);

-- === user_roles (users read own) ===
DROP POLICY IF EXISTS "Users can read own roles" ON public.user_roles;
CREATE POLICY "Users can read own roles" ON public.user_roles
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- === analytics_events (public insert with validation) ===
DROP POLICY IF EXISTS "Permissive validated inserts on analytics_events" ON public.analytics_events;
CREATE POLICY "Permissive validated inserts on analytics_events" ON public.analytics_events
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    page_path IS NOT NULL
    AND length(TRIM(BOTH FROM page_path)) > 0
    AND event_type IS NOT NULL
    AND length(TRIM(BOTH FROM event_type)) > 0
    AND length(event_type) < 100
    AND length(page_path) < 500
  );

-- === email_leads (public insert with validation) ===
DROP POLICY IF EXISTS "Permissive validated inserts on email_leads" ON public.email_leads;
CREATE POLICY "Permissive validated inserts on email_leads" ON public.email_leads
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    email IS NOT NULL
    AND length(TRIM(BOTH FROM email)) > 5
    AND email ~ '^[^@]+@[^@]+\.[^@]+$'
  );

-- === contact_messages (public insert with validation) ===
DROP POLICY IF EXISTS "Permissive validated inserts on contact_messages" ON public.contact_messages;
CREATE POLICY "Permissive validated inserts on contact_messages" ON public.contact_messages
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    name IS NOT NULL
    AND length(TRIM(BOTH FROM name)) >= 2
    AND length(name) <= 100
    AND email IS NOT NULL
    AND email ~ '^[^@]+@[^@]+\.[^@]+$'
    AND message IS NOT NULL
    AND length(TRIM(BOTH FROM message)) >= 10
    AND length(message) <= 5000
  );

-- Admin-only read policies stay RESTRICTIVE (they narrow access, which is correct when combined with permissive)
-- No changes needed for: "Admins can read analytics_events", "Admins can read email_leads", "Admins can read contact messages", "Admins can manage ECOS rules", "Admins can manage all roles"
