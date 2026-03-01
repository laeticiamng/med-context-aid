
-- User fiches (personal medical cards)
CREATE TABLE public.user_fiches (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  sync_id UUID NOT NULL,
  titre TEXT NOT NULL,
  categorie TEXT NOT NULL DEFAULT '',
  tags TEXT[] NOT NULL DEFAULT '{}',
  contenu TEXT NOT NULL DEFAULT '',
  resume_rapide TEXT,
  priorite INTEGER NOT NULL DEFAULT 3,
  hits INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, sync_id)
);
ALTER TABLE public.user_fiches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own fiches" ON public.user_fiches FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- User listening sessions
CREATE TABLE public.user_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  sync_id UUID NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ,
  transcription TEXT NOT NULL DEFAULT '',
  fiches_displayed JSONB NOT NULL DEFAULT '[]',
  duration INTEGER,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, sync_id)
);
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own sessions" ON public.user_sessions FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- User SDD progress (keyed by user + sdd_numero)
CREATE TABLE public.user_sdd_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  sdd_numero INTEGER NOT NULL,
  statut_revision TEXT NOT NULL DEFAULT 'non_vue',
  notes_personnelles TEXT NOT NULL DEFAULT '',
  scores_moyens DOUBLE PRECISION[] NOT NULL DEFAULT '{}',
  dates_revisions TEXT[] NOT NULL DEFAULT '{}',
  favori BOOLEAN NOT NULL DEFAULT false,
  ease_factor DOUBLE PRECISION,
  "interval" INTEGER,
  next_review_date TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, sdd_numero)
);
ALTER TABLE public.user_sdd_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own sdd progress" ON public.user_sdd_progress FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- User training sessions
CREATE TABLE public.user_training_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  sync_id UUID NOT NULL,
  date TIMESTAMPTZ NOT NULL DEFAULT now(),
  mode TEXT NOT NULL DEFAULT 'aleatoire',
  stations JSONB NOT NULL DEFAULT '[]',
  score_total INTEGER NOT NULL DEFAULT 0,
  score_max INTEGER NOT NULL DEFAULT 0,
  duree_total INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, sync_id)
);
ALTER TABLE public.user_training_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own training" ON public.user_training_sessions FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
