-- 1. Create user_roles enum and table
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles without recursion
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- RLS for user_roles
CREATE POLICY "Users can read own roles"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can manage all roles"
  ON public.user_roles FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 2. Fix communication_scores: drop permissive policy, add user_id, add proper RLS
DROP POLICY IF EXISTS "Allow all operations on communication_scores" ON public.communication_scores;

ALTER TABLE public.communication_scores ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE POLICY "Users can read own scores"
  ON public.communication_scores FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own scores"
  ON public.communication_scores FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- 3. Fix ecos_rules: restrict write to admins only
DROP POLICY IF EXISTS "Anyone can manage ECOS rules" ON public.ecos_rules;
DROP POLICY IF EXISTS "Anyone can read ECOS rules" ON public.ecos_rules;

CREATE POLICY "Anyone can read ECOS rules"
  ON public.ecos_rules FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage ECOS rules"
  ON public.ecos_rules FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));