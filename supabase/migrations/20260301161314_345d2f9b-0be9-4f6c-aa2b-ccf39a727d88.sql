-- Table to store official ECOS rules and reference data
CREATE TABLE public.ecos_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Allow public read access (reference data)
ALTER TABLE public.ecos_rules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read ECOS rules" ON public.ecos_rules FOR SELECT USING (true);
CREATE POLICY "Anyone can manage ECOS rules" ON public.ecos_rules FOR ALL USING (true) WITH CHECK (true);