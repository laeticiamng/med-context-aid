import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, ListeningSession } from '@/lib/db';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Clock, FileText, Trash2, Eye, CalendarDays } from 'lucide-react';

function formatDuration(seconds?: number): string {
  if (!seconds) return '—';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}min ${s}s` : `${s}s`;
}

function formatDate(d: Date): string {
  return new Date(d).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export default function HistoryPage() {
  const sessions = useLiveQuery(() => db.sessions.orderBy('startedAt').reverse().toArray()) ?? [];
  const [viewSession, setViewSession] = useState<ListeningSession | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ListeningSession | null>(null);
  const [deleteAllOpen, setDeleteAllOpen] = useState(false);

  const confirmDelete = async () => {
    if (!deleteTarget?.id) return;
    await db.sessions.delete(deleteTarget.id);
    setDeleteTarget(null);
  };

  const clearAll = async () => {
    await db.sessions.clear();
  };

  // Generate summary from session
  const buildSummary = (session: ListeningSession): string => {
    const lines: string[] = [];
    lines.push(`📅 ${formatDate(session.startedAt)}`);
    if (session.duration) lines.push(`⏱ Durée : ${formatDuration(session.duration)}`);
    if (session.fichesDisplayed?.length > 0) {
      lines.push('');
      lines.push(`📋 ${session.fichesDisplayed.length} fiche(s) affichée(s) :`);
      const unique = [...new Map(session.fichesDisplayed.map(f => [f.ficheId, f])).values()];
      unique.forEach(f => {
        lines.push(`  • ${f.titre}`);
      });
    }
    if (session.transcription) {
      const wordCount = session.transcription.split(/\s+/).length;
      lines.push('');
      lines.push(`💬 Transcription : ${wordCount} mots`);
    }
    return lines.join('\n');
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Helmet><title>Historique — MedContext</title><meta name="robots" content="noindex" /></Helmet>
      <div className="sticky top-0 z-10 bg-background border-b border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold">Historique</h1>
          {sessions.length > 0 && (
            <Button size="sm" variant="outline" className="text-xs text-destructive" onClick={() => setDeleteAllOpen(true)}>
              Tout effacer
            </Button>
          )}
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-2">
          {sessions.length === 0 && (
            <div className="text-center py-12 space-y-3">
              <Clock className="h-10 w-10 mx-auto text-muted-foreground" />
              <p className="font-medium">Aucune session enregistrée</p>
              <p className="text-sm text-muted-foreground max-w-xs mx-auto">
                Quand vous utiliserez le mode écoute ou le téléprompteur, vos sessions seront enregistrées ici avec la transcription et les fiches consultées.
              </p>
            </div>
          )}
          {sessions.map(s => (
            <Card key={s.id} className="overflow-hidden">
              <div className="flex items-start p-3 gap-3">
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                    <p className="text-sm font-medium">{formatDate(s.startedAt)}</p>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {formatDuration(s.duration)}
                    </span>
                    {s.fichesDisplayed?.length > 0 && (
                      <span className="flex items-center gap-1">
                        <FileText className="h-3 w-3" /> {s.fichesDisplayed.length} fiche(s)
                      </span>
                    )}
                  </div>
                  {s.fichesDisplayed?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1">
                      {[...new Set(s.fichesDisplayed.map(f => f.titre))].slice(0, 3).map(t => (
                        <span key={t} className="text-[10px] rounded-full bg-secondary px-1.5 py-0.5">{t}</span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setViewSession(s)} aria-label="Voir la session">
                    <Eye className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => setDeleteTarget(s)} aria-label="Supprimer la session">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </ScrollArea>

      {/* View Session Dialog */}
      {viewSession && (
        <Dialog open={!!viewSession} onOpenChange={() => setViewSession(null)}>
          <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-base">Détail de la session</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {/* Summary */}
              <div className="rounded-md bg-secondary/50 p-3 text-sm whitespace-pre-wrap font-mono">
                {buildSummary(viewSession)}
              </div>

              {/* Transcription */}
              {viewSession.transcription && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2">Transcription complète</p>
                  <div className="rounded-md bg-card border border-border p-3 text-sm leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
                    {viewSession.transcription}
                  </div>
                </div>
              )}

              {/* Timeline */}
              {viewSession.fichesDisplayed?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2">Timeline des fiches</p>
                  <div className="space-y-1">
                    {viewSession.fichesDisplayed.map((f, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm">
                        <span className="text-xs text-muted-foreground w-16 shrink-0">
                          {new Date(f.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>
                        <span className="truncate">{f.titre}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Single Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette session ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette session sera définitivement supprimée.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Supprimer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete All Confirmation */}
      <AlertDialog open={deleteAllOpen} onOpenChange={setDeleteAllOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Effacer tout l'historique ?</AlertDialogTitle>
            <AlertDialogDescription>
              {sessions.length} session{sessions.length > 1 ? 's' : ''} sera{sessions.length > 1 ? 'ont' : ''} supprimée{sessions.length > 1 ? 's' : ''} définitivement.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={() => { clearAll(); setDeleteAllOpen(false); }}>Supprimer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
