import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FicheSDD, getFamilleColor, getTombabiliteLabel, FAMILLES_SDD } from '@/lib/ecos-types';
import { COMPETENCES_GENERIQUES } from '@/lib/r2c-competences';
import { printSddSheet } from '@/lib/pdf-export';
import { db } from '@/lib/db';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  ChevronLeft, Star, BookOpen, AlertTriangle, Stethoscope, FlaskConical,
  Brain, Pill, Megaphone, Users, GraduationCap, Zap, MessageSquare,
  Lightbulb, Ban, Gem, Clipboard, Siren, Image, Wrench, Printer, Monitor,
  Sparkles, Loader2, Target, ShieldCheck, BookMarked,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface Props {
  sdd: FicheSDD;
  onBack: () => void;
}

interface SectionDef {
  key: string;
  icon: React.ReactNode;
  title: string;
  emoji: string;
  content: string;
}

export function SddDetailView({ sdd, onBack }: Props) {
  const navigate = useNavigate();
  const [notes, setNotes] = useState(sdd.notesPersonnelles || '');
  const [notesOpen, setNotesOpen] = useState(false);
  const [enriching, setEnriching] = useState(false);
  const [showRangB, setShowRangB] = useState(true);
  const notesRef = useRef(notes);
  notesRef.current = notes;

  // Save notes on unmount to prevent data loss
  useEffect(() => {
    return () => {
      if (sdd.id && notesRef.current !== (sdd.notesPersonnelles || '')) {
        db.fichesSDD.update(sdd.id, { notesPersonnelles: notesRef.current });
      }
    };
  }, [sdd.id, sdd.notesPersonnelles]);

  const enrichWithAI = async (retryCount = 0) => {
    if (!sdd.id) return;
    setEnriching(true);
    const MAX_RETRIES = 2;
    try {
      const { data, error } = await supabase.functions.invoke('enrich-sdd', {
        body: { sddNumero: sdd.numero, sddTitre: sdd.titre, famille: sdd.famille, specialites: sdd.specialites },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      await db.fichesSDD.update(sdd.id, { ...data, sourceValidation: 'ia_enrichi' });
      toast.success(`SDD ${sdd.numero} enrichie avec succès !`);
      onBack();
    } catch (e: unknown) {
      if (retryCount < MAX_RETRIES) {
        toast.warning(`Enrichissement en cours, nouvelle tentative…`);
        setEnriching(false);
        return enrichWithAI(retryCount + 1);
      }
      toast.error(`L'enrichissement n'a pas abouti. Vérifiez votre connexion et réessayez.`);
    } finally {
      setEnriching(false);
    }
  };

  const [isFavori, setIsFavori] = useState(sdd.favori);

  const toggleFavori = async () => {
    if (!sdd.id) return;
    const newVal = !isFavori;
    await db.fichesSDD.update(sdd.id, { favori: newVal });
    setIsFavori(newVal);
    toast.success(newVal ? 'Ajouté aux favoris' : 'Retiré des favoris');
  };

  const updateStatut = async (statut: 'non_vue' | 'en_cours' | 'maitrisee') => {
    if (!sdd.id) return;
    const revisions = [...sdd.datesDernieresRevisions, new Date().toISOString()];
    await db.fichesSDD.update(sdd.id, { statutRevision: statut, datesDernieresRevisions: revisions });
    const labels: Record<string, string> = { non_vue: 'Non vue', en_cours: 'En cours', maitrisee: 'Maîtrisée' };
    toast.success(`Statut → ${labels[statut] || statut}`);
  };

  const saveNotes = async () => {
    if (!sdd.id) return;
    await db.fichesSDD.update(sdd.id, { notesPersonnelles: notes });
    toast.success('Notes sauvegardées');
  };

  const sections: SectionDef[] = [
    { key: 'resume', icon: <Clipboard className="h-4 w-4" />, title: 'RÉSUMÉ RAPIDE', emoji: '📋', content: sdd.resumeRapide },
    { key: 'aNePasOublier', icon: <AlertTriangle className="h-4 w-4" />, title: 'À NE JAMAIS OUBLIER', emoji: '🚨', content: sdd.aNeJamaisOublier?.join('\n• ') ? '• ' + sdd.aNeJamaisOublier.join('\n• ') : '' },
    { key: 'interrogatoire', icon: <MessageSquare className="h-4 w-4" />, title: 'SI ON ME DEMANDE D\'INTERROGER...', emoji: '💬', content: sdd.interrogatoireCible },
    { key: 'examen', icon: <Stethoscope className="h-4 w-4" />, title: 'SI ON ME DEMANDE D\'EXAMINER...', emoji: '🩺', content: sdd.examenCliniqueCible },
    { key: 'bilan', icon: <FlaskConical className="h-4 w-4" />, title: 'SI ON ME DEMANDE UN BILAN...', emoji: '🔬', content: sdd.bilanPremiereIntention },
    { key: 'diagnostic', icon: <Brain className="h-4 w-4" />, title: 'SI ON ME DEMANDE UN DIAGNOSTIC...', emoji: '🧠', content: sdd.strategieDiagnostique },
    { key: 'etiologies', icon: <BookOpen className="h-4 w-4" />, title: 'ÉTIOLOGIES PRINCIPALES', emoji: '📖', content: sdd.etiologiesPrincipales },
    { key: 'gravite', icon: <Siren className="h-4 w-4" />, title: 'SIGNES DE GRAVITÉ', emoji: '⚠️', content: sdd.signesGravite },
    { key: 'traitement', icon: <Pill className="h-4 w-4" />, title: 'SI ON ME DEMANDE DE TRAITER...', emoji: '💊', content: sdd.principesTraitement },
    { key: 'annonce', icon: <Megaphone className="h-4 w-4" />, title: 'SI ON ME DEMANDE D\'ANNONCER...', emoji: '📢', content: sdd.annonce || '' },
    { key: 'communication', icon: <Users className="h-4 w-4" />, title: 'SI ON ME DEMANDE DE COMMUNIQUER...', emoji: '📞', content: sdd.communicationInterpro || '' },
    { key: 'education', icon: <GraduationCap className="h-4 w-4" />, title: 'SI ON ME DEMANDE D\'ÉDUQUER...', emoji: '🎓', content: sdd.educationPatient },
    { key: 'urgence', icon: <Zap className="h-4 w-4" />, title: 'SI ON ME DEMANDE DE GÉRER UNE URGENCE...', emoji: '⚡', content: sdd.urgenceVitale || '' },
    { key: 'iconographie', icon: <Image className="h-4 w-4" />, title: 'SI ON ME DEMANDE D\'INTERPRÉTER UNE IMAGE...', emoji: '🖼️', content: sdd.iconographie || '' },
    { key: 'procedure', icon: <Wrench className="h-4 w-4" />, title: 'SI ON ME DEMANDE UN GESTE...', emoji: '🔧', content: sdd.procedure || '' },
  ].filter(s => s.content?.trim());

  const tombabilite = getTombabiliteLabel(sdd.tombabilite);

  // R2C data
  const attendus = sdd.attendusApprentissage || [];
  const competences = sdd.competencesGeneriques || [];
  const itemsR2C = sdd.itemsConnaissanceR2C || [];
  const itemsRangA = itemsR2C.filter(i => i.rang === 'A');
  const itemsRangB = itemsR2C.filter(i => i.rang === 'B');

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Header */}
      <div className="shrink-0 px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2 mb-2">
          <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={onBack}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span
                className="shrink-0 text-xs font-bold px-1.5 py-0.5 rounded text-white"
                style={{ backgroundColor: getFamilleColor(sdd.famille) }}
              >
                SDD {sdd.numero}
              </span>
              <span className="text-xs text-muted-foreground">
                Famille {sdd.famille} • {'⭐'.repeat(sdd.difficulte)}
              </span>
            </div>
            <h2 className="text-base font-bold leading-tight mt-0.5">{sdd.titre}</h2>
          </div>
          <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={toggleFavori}>
            <Star className={cn("h-4 w-4", isFavori && "text-yellow-500 fill-yellow-500")} />
          </Button>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold" style={{ color: tombabilite.color }}>
            🎯 Tombabilité : {tombabilite.label}
          </span>
          {sdd.sourceValidation === 'college' && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-green-500/15 text-green-600">✓ Réf. Collège</span>
          )}
          {sdd.sourceValidation === 'ia_enrichi' && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-yellow-500/15 text-yellow-600">⚡ Enrichi IA</span>
          )}
          {sdd.sourceValidation === 'stub' && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-secondary text-muted-foreground">◌ Minimal</span>
          )}
          {sdd.specialites.slice(0, 3).map(s => (
            <span key={s} className="text-[10px] rounded-full bg-secondary px-1.5 py-0.5">{s}</span>
          ))}
        </div>
        <div className="flex gap-1 mt-2">
          {([
            { val: 'non_vue' as const, label: '📕 Non vue', color: 'text-destructive' },
            { val: 'en_cours' as const, label: '📙 En cours', color: 'text-orange-500' },
            { val: 'maitrisee' as const, label: '📗 Maîtrisée', color: 'text-green-500' },
          ]).map(s => (
            <button
              key={s.val}
              className={cn(
                "text-[10px] px-2 py-1 rounded border transition-colors",
                sdd.statutRevision === s.val ? "border-primary bg-primary/10 font-semibold" : "border-border",
                s.color
              )}
              onClick={() => updateStatut(s.val)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-3">
          {/* Definition */}
          {sdd.definition && (
            <div className="text-sm leading-relaxed text-muted-foreground border-l-2 border-border pl-3">
              {sdd.definition}
            </div>
          )}

          {/* ====== ATTENDUS D'APPRENTISSAGE ====== */}
          {attendus.length > 0 && (
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="flex items-center gap-2 px-3 py-2 bg-purple-500/10 border-b border-border">
                <Target className="h-4 w-4 text-purple-500" />
                <span className="text-xs font-bold tracking-wide">🎯 ATTENDUS D'APPRENTISSAGE</span>
              </div>
              <div className="px-3 py-2 space-y-1">
                {attendus.map((a, i) => (
                  <p key={i} className="text-sm flex items-start gap-2">
                    <span className="text-purple-500 shrink-0 mt-0.5">▸</span>
                    <span>{a}</span>
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* ====== COMPÉTENCES GÉNÉRIQUES ====== */}
          {competences.length > 0 && (
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="flex items-center gap-2 px-3 py-2 bg-indigo-500/10 border-b border-border">
                <ShieldCheck className="h-4 w-4 text-indigo-500" />
                <span className="text-xs font-bold tracking-wide">🏅 COMPÉTENCES GÉNÉRIQUES</span>
              </div>
              <div className="px-3 py-2 flex flex-wrap gap-1.5">
                {competences.map((c, i) => {
                  const meta = COMPETENCES_GENERIQUES.find(cg => cg.code === c.code);
                  return (
                    <Badge
                      key={i}
                      variant="outline"
                      className="text-[10px] font-semibold border-2"
                      style={{
                        borderColor: meta?.color || 'hsl(var(--border))',
                        color: meta?.color || 'hsl(var(--foreground))',
                        backgroundColor: `${meta?.color || '#888'}15`,
                      }}
                    >
                      {c.label}
                    </Badge>
                  );
                })}
              </div>
            </div>
          )}

          {/* ====== ITEMS DE CONNAISSANCE R2C ====== */}
          {itemsR2C.length > 0 && (
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="flex items-center justify-between px-3 py-2 bg-teal-500/10 border-b border-border">
                <div className="flex items-center gap-2">
                  <BookMarked className="h-4 w-4 text-teal-500" />
                  <span className="text-xs font-bold tracking-wide">📚 ITEMS DE CONNAISSANCE R2C</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-green-500/15 text-green-600">A: {itemsRangA.length}</span>
                  <button
                    onClick={() => setShowRangB(!showRangB)}
                    className={cn(
                      "text-[10px] font-bold px-1.5 py-0.5 rounded transition-colors",
                      showRangB ? "bg-blue-500/15 text-blue-600" : "bg-secondary text-muted-foreground"
                    )}
                  >
                    B: {itemsRangB.length}
                  </button>
                </div>
              </div>
              <div className="px-3 py-2 space-y-2">
                {/* Group by item number */}
                {Array.from(new Set(itemsR2C.map(i => i.itemNumero))).map(num => {
                  const itemsForNum = itemsR2C.filter(i => i.itemNumero === num && (i.rang === 'A' || showRangB));
                  if (itemsForNum.length === 0) return null;
                  return (
                    <div key={num} className="space-y-1">
                      <p className="text-[11px] font-bold text-muted-foreground">
                        Item {num} — {itemsForNum[0]?.itemTitre}
                      </p>
                      {itemsForNum.map((item, j) => (
                        <div key={j} className="flex items-start gap-2 text-sm pl-2">
                          <span
                            className={cn(
                              "shrink-0 text-[9px] font-bold px-1 py-0.5 rounded mt-0.5",
                              item.rang === 'A' ? "bg-green-500/15 text-green-600" : "bg-blue-500/15 text-blue-600"
                            )}
                          >
                            {item.rang}
                          </span>
                          <span className="text-xs">
                            <span className="text-muted-foreground">{item.rubrique} — </span>
                            {item.intitule}
                          </span>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Structured sections */}
          {sections.map(section => (
            <div key={section.key} className="rounded-lg border border-border overflow-hidden">
              <div className="flex items-center gap-2 px-3 py-2 bg-secondary/50 border-b border-border">
                <span className="text-sm">{section.emoji}</span>
                <span className="text-xs font-bold tracking-wide">{section.title}</span>
              </div>
              <div className="px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap">
                {section.content}
              </div>
            </div>
          ))}

          {/* Réflexes ECOS */}
          {sdd.reflexesECOS?.length > 0 && (
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="flex items-center gap-2 px-3 py-2 bg-green-500/10 border-b border-border">
                <Lightbulb className="h-4 w-4 text-green-500" />
                <span className="text-xs font-bold tracking-wide">⚡ RÉFLEXES ECOS</span>
              </div>
              <div className="px-3 py-2 space-y-1">
                {sdd.reflexesECOS.map((r, i) => (
                  <p key={i} className="text-sm">✓ {r}</p>
                ))}
              </div>
            </div>
          )}

          {/* Pièges fréquents */}
          {sdd.piegesFrequents?.length > 0 && (
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="flex items-center gap-2 px-3 py-2 bg-destructive/10 border-b border-border">
                <Ban className="h-4 w-4 text-destructive" />
                <span className="text-xs font-bold tracking-wide">⚠️ PIÈGES FRÉQUENTS</span>
              </div>
              <div className="px-3 py-2 space-y-1">
                {sdd.piegesFrequents.map((p, i) => (
                  <p key={i} className="text-sm">✗ {p}</p>
                ))}
              </div>
            </div>
          )}

          {/* Phrases clés */}
          {sdd.phrasesCles?.length > 0 && (
            <div className="rounded-lg border border-border overflow-hidden">
              <div className="flex items-center gap-2 px-3 py-2 bg-blue-500/10 border-b border-border">
                <Gem className="h-4 w-4 text-blue-500" />
                <span className="text-xs font-bold tracking-wide">💎 PHRASES QUI RAPPORTENT DES POINTS</span>
              </div>
              <div className="px-3 py-2 space-y-1">
                {sdd.phrasesCles.map((p, i) => (
                  <p key={i} className="text-sm italic">• {p}</p>
                ))}
              </div>
            </div>
          )}

          {/* Items R2C + domaines */}
          <div className="text-xs text-muted-foreground space-y-1 pt-2 border-t border-border">
            {sdd.itemsR2C.length > 0 && (
              <p>📎 Items R2C : {sdd.itemsR2C.join(', ')}</p>
            )}
            {sdd.domainesECOS.length > 0 && (
              <p>🎯 Domaines ECOS : {sdd.domainesECOS.join(', ')}</p>
            )}
          </div>

          {/* Actions */}
          <div className="pt-2 space-y-2">
            {(sdd.sourceValidation === 'stub' || !sdd.definition || !sdd.interrogatoireCible) && (
              <Button variant="default" size="sm" className="w-full gap-2" onClick={() => enrichWithAI()} disabled={enriching}>
                {enriching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                {enriching ? 'Enrichissement IA en cours...' : 'Enrichir cette SDD avec l\'IA'}
              </Button>
            )}
            <Button variant="outline" size="sm" className="w-full gap-2" onClick={() => navigate(`/teleprompter?sdd=${sdd.numero}`)}>
              <Monitor className="h-4 w-4" />
              Lire au Téléprompteur
            </Button>
            <Button variant="outline" size="sm" className="w-full gap-2" onClick={() => printSddSheet([sdd])}>
              <Printer className="h-4 w-4" />
              Exporter PDF "Je dis / Je fais / Je conclus"
            </Button>
          </div>

          {/* Notes personnelles */}
          <div className="pt-2">
            <button className="text-xs text-muted-foreground hover:text-foreground transition-colors" onClick={() => setNotesOpen(!notesOpen)}>
              📝 Notes personnelles {notesOpen ? '▾' : '▸'}
            </button>
            {notesOpen && (
              <div className="mt-2 space-y-2">
                <Textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  onBlur={saveNotes}
                  placeholder="Ajoutez vos notes ici..."
                  className="text-sm min-h-[80px]"
                />
                <p className="text-[10px] text-muted-foreground">Les notes sont sauvegardées automatiquement</p>
              </div>
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
