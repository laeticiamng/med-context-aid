import { useState } from 'react';

import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Send, Check, Mail, MessageSquare } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { trackEvent } from '@/hooks/use-analytics';
import { checkClientRateLimit } from '@/lib/rate-limit';
import { motion } from 'framer-motion';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    const trimmedName = name.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || trimmedName.length > 100) {
      toast.error('Nom invalide (1-100 caractères)');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) || trimmedEmail.length > 255) {
      toast.error('Adresse email invalide');
      return;
    }
    if (!trimmedMessage || trimmedMessage.length < 10 || trimmedMessage.length > 2000) {
      toast.error('Message : 10 à 2000 caractères');
      return;
    }
    if (subject.trim().length > 200) {
      toast.error('Sujet trop long (max 200 caractères)');
      return;
    }
    if (!checkClientRateLimit('contact_form', 3, 300_000)) {
      toast.error('Trop de tentatives. Réessayez dans quelques minutes.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from('contact_messages').insert({
        name: trimmedName,
        email: trimmedEmail,
        subject: subject.trim(),
        message: trimmedMessage,
      });
      if (error) throw error;
      trackEvent('contact_form_submitted');
      setSent(true);
      toast.success('Message envoyé !');
    } catch {
      toast.error('Erreur lors de l\'envoi. Réessayez.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Contact — MedContext</title>
        <meta name="description" content="Contactez l'équipe MedContext pour toute question sur la préparation aux ECOS, les SDD ou l'utilisation de la plateforme." />
      </Helmet>

      <div className="mx-auto max-w-lg px-4 py-12">
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1 mb-8">
          <ArrowLeft className="h-3.5 w-3.5" /> Retour à l'accueil
        </Link>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                <MessageSquare className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-xl">Contactez-nous</CardTitle>
              <CardDescription>
                Une question, un bug, une suggestion ? Écrivez-nous.
              </CardDescription>
            </CardHeader>

            {sent ? (
              <CardContent className="text-center py-8">
                <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Check className="h-6 w-6 text-primary" />
                </div>
                <p className="font-semibold text-lg">Message envoyé !</p>
                <p className="text-sm text-muted-foreground mt-2">Nous vous répondrons dans les meilleurs délais.</p>
                <Button variant="outline" className="mt-6" onClick={() => setSent(false)}>
                  Envoyer un autre message
                </Button>
              </CardContent>
            ) : (
              <form onSubmit={handleSubmit}>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="contact-name">Nom</Label>
                    <Input id="contact-name" placeholder="Votre nom" value={name} onChange={e => setName(e.target.value)} required maxLength={100} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input id="contact-email" type="email" placeholder="vous@exemple.com" className="pl-9" value={email} onChange={e => setEmail(e.target.value)} required maxLength={255} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact-subject">Sujet <span className="text-muted-foreground">(optionnel)</span></Label>
                    <Input id="contact-subject" placeholder="Sujet de votre message" value={subject} onChange={e => setSubject(e.target.value)} maxLength={200} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contact-message">Message</Label>
                    <Textarea id="contact-message" placeholder="Décrivez votre demande…" rows={5} value={message} onChange={e => setMessage(e.target.value)} required minLength={10} maxLength={2000} />
                    <p className="text-xs text-muted-foreground text-right">{message.length}/2000</p>
                  </div>
                  <Button type="submit" className="w-full gap-2" disabled={loading}>
                    {loading ? '…' : <><Send className="h-4 w-4" /> Envoyer</>}
                  </Button>
                </CardContent>
              </form>
            )}
          </Card>
        </motion.div>

        <p className="text-xs text-muted-foreground text-center mt-6">
          Vous pouvez aussi nous écrire directement à{' '}
          <a href="mailto:contact@emotionscare.com" className="text-primary hover:underline">contact@emotionscare.com</a>
        </p>
        <p className="text-xs text-muted-foreground text-center mt-2">
          EMOTIONSCARE SASU — SIREN 944 505 445 — 80000 Amiens, France
        </p>
      </div>
    </div>
  );
}
