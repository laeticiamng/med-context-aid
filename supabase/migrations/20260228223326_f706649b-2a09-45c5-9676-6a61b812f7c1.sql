
CREATE TABLE public.communication_scores (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sdd_numero INTEGER NOT NULL,
  sdd_titre TEXT NOT NULL,
  type_station TEXT NOT NULL,
  clarte_score INTEGER NOT NULL CHECK (clarte_score BETWEEN 1 AND 5),
  clarte_commentaire TEXT NOT NULL,
  structure_score INTEGER NOT NULL CHECK (structure_score BETWEEN 1 AND 5),
  structure_commentaire TEXT NOT NULL,
  empathie_score INTEGER NOT NULL CHECK (empathie_score BETWEEN 1 AND 5),
  empathie_commentaire TEXT NOT NULL,
  total_score INTEGER NOT NULL,
  commentaire_global TEXT NOT NULL,
  suggestions TEXT[] NOT NULL DEFAULT '{}',
  transcription TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- No RLS needed - public study app without auth
ALTER TABLE public.communication_scores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all operations on communication_scores"
  ON public.communication_scores
  FOR ALL
  USING (true)
  WITH CHECK (true);
