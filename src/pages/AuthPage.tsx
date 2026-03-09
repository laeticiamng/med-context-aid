import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Navigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Mail, Lock, Loader2, Stethoscope, ArrowLeft } from 'lucide-react';
import { trackEvent } from '@/hooks/use-analytics';
import { Link } from 'react-router-dom';
import { checkClientRateLimit } from '@/lib/rate-limit';

export default function AuthPage() {
  const { user, loading } = useAuth();
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<'login' | 'signup'>(searchParams.get('mode') === 'signup' ? 'signup' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (user) return <Navigate to="/ecoute" replace />;

  const validatePassword = (pwd: string): string | null => {
    if (pwd.length < 8) return 'Le mot de passe doit contenir au moins 8 caractères';
    if (!/[A-Z]/.test(pwd)) return 'Le mot de passe doit contenir au moins une majuscule';
    if (!/[a-z]/.test(pwd)) return 'Le mot de passe doit contenir au moins une minuscule';
    if (!/[0-9]/.test(pwd)) return 'Le mot de passe doit contenir au moins un chiffre';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    if (mode === 'signup') {
      const pwdError = validatePassword(password);
      if (pwdError) {
        toast.error(pwdError);
        return;
      }
    }

    if (!checkClientRateLimit('auth_submit', 5, 60_000)) {
      toast.error('Trop de tentatives. Réessayez dans 1 minute.');
      return;
    }
    setSubmitting(true);

    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        trackEvent('conversion_signup');
        toast.success('Inscription réussie ! Vérifiez votre email (pensez à regarder dans les spams) pour confirmer votre compte.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        trackEvent('conversion_login');
        toast.success('Connexion réussie');
      }
    } catch (err: any) {
      const msg = err?.message?.includes('Invalid login')
        ? 'Email ou mot de passe incorrect'
        : err?.message?.includes('already registered')
        ? 'Cet email est déjà inscrit'
        : err?.message?.includes('Email not confirmed')
        ? 'Veuillez confirmer votre email avant de vous connecter'
        : err?.message?.includes('weak_password') || err?.message?.includes('at least')
        ? 'Mot de passe trop faible. Min. 8 caractères, 1 majuscule, 1 minuscule, 1 chiffre.'
        : err?.message || 'Une erreur est survenue';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      toast.error('Entrez votre email pour réinitialiser le mot de passe');
      return;
    }
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      toast.success('Email de réinitialisation envoyé. Vérifiez votre boîte mail.');
    } catch (err: any) {
      toast.error(err?.message || 'Erreur lors de l\'envoi');
    }
  };

  const pageTitle = mode === 'signup' ? 'Créer un compte — MedContext' : 'Connexion — MedContext';

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content="Connectez-vous ou créez un compte MedContext pour accéder à vos révisions ECOS, fiches personnalisées et scoring IA." />
        <meta name="robots" content="noindex" />
      </Helmet>
      <div className="flex items-center justify-center min-h-screen px-4 bg-background">
      <Card className="w-full max-w-sm">
        <motion.div
          className="flex flex-col items-center gap-1 mb-4"
          initial={{ opacity: 0, scale: 0.8, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        >
          <motion.div
            className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center"
            initial={{ rotate: -15 }}
            animate={{ rotate: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut', delay: 0.15 }}
          >
            <Stethoscope className="h-7 w-7 text-primary" />
          </motion.div>
          <motion.span
            className="text-lg font-bold tracking-tight"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            MedContext
          </motion.span>
        </motion.div>
        <CardHeader className="text-center pt-0">
          <CardTitle className="text-xl">
            {mode === 'login' ? 'Connexion' : 'Créer un compte gratuit'}
          </CardTitle>
          <CardDescription>
            {mode === 'login'
              ? 'Connectez-vous à votre compte'
              : 'Rejoignez MedContext en 30 secondes'}
          </CardDescription>
          {mode === 'signup' && (
            <ul className="text-xs text-muted-foreground mt-3 space-y-1.5 text-left pl-1">
              <li className="flex items-center gap-2">✓ <span>Accès aux <strong className="text-foreground">356 situations</strong> de départ officielles</span></li>
              <li className="flex items-center gap-2">✓ <span>Entraînement ECOS avec <strong className="text-foreground">scoring par IA</strong></span></li>
              <li className="flex items-center gap-2">✓ <span>Révisions planifiées & mode hors-ligne — <strong className="text-foreground">100% gratuit</strong></span></li>
            </ul>
          )}
          {mode === 'login' && (
            <p className="text-xs text-muted-foreground mt-2">
              Retrouvez vos révisions, vos fiches et votre progression.
            </p>
          )}
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="vous@exemple.com"
                  className="pl-9"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className="pl-9"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                />
              </div>
              {mode === 'signup' && (
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Min. 8 caractères, 1 majuscule, 1 minuscule, 1 chiffre</p>
                  <p className="text-[11px] text-muted-foreground">
                    En vous inscrivant, vous acceptez les{' '}
                    <Link to="/cgu" className="text-primary hover:underline" target="_blank">CGU</Link>{' '}et la{' '}
                    <Link to="/confidentialite" className="text-primary hover:underline" target="_blank">politique de confidentialité</Link>.
                  </p>
                </div>
              )}
            </div>
            {mode === 'login' && (
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-xs text-primary hover:underline"
              >
                Mot de passe oublié ?
              </button>
            )}
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {mode === 'login' ? 'Se connecter' : 'S\'inscrire'}
            </Button>
            <button
              type="button"
              onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {mode === 'login'
                ? 'Pas encore de compte ? S\'inscrire'
                : 'Déjà un compte ? Se connecter'}
            </button>
            <Link to="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1">
              <ArrowLeft className="h-3.5 w-3.5" /> Retour à l'accueil
            </Link>
          </CardFooter>
        </form>
      </Card>
    </div>
    </>
  );
}
