import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import {
  BookOpen, Clock, Target, Mic, Shield, Stethoscope,
  AlertTriangle, MessageCircle, Users, GraduationCap,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface EcosRule {
  key: string;
  value: any;
}

export function EcosRulesReference({ onDomainClick }: { onDomainClick?: (domain: string) => void }) {
  const [rules, setRules] = useState<EcosRule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('ecos_rules')
      .select('key, value')
      .then(({ data }) => {
        if (data) setRules(data as EcosRule[]);
        setLoading(false);
      });
  }, []);

  const getRule = (key: string) => rules.find(r => r.key === key)?.value;

  if (loading) return null;
  if (rules.length === 0) return null;

  const format = getRule('format_examen');
  const notation = getRule('notation');
  const domaines = getRule('domaines_evaluation');
  const types = getRule('types_station');
  const communication = getRule('grille_communication');
  const conseils = getRule('conseils_communication');
  const procedures = getRule('procedures_gestes');
  const cng = getRule('regles_cng_2025');

  return (
    <div className="space-y-3">
      {/* Overview card */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <GraduationCap className="h-4 w-4" />
            Règles ECOS officielles (CNG)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {format && (
            <div className="grid grid-cols-2 gap-3 text-center">
              <div>
                <p className="text-2xl font-bold">{format.nb_stations}</p>
                <p className="text-[10px] text-muted-foreground">Stations</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{format.nb_jours}</p>
                <p className="text-[10px] text-muted-foreground">Jours</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{format.duree_station_min?.join('-')}′</p>
                <p className="text-[10px] text-muted-foreground">Par station</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-destructive">{format.seuil_validation}</p>
                <p className="text-[10px] text-muted-foreground">Seuil validation</p>
              </div>
            </div>
          )}
          {cng && (
            <div className="flex gap-2 justify-center mt-3">
              <Badge variant="secondary" className="text-[10px]">EDN {cng.poids_edn}%</Badge>
              <Badge className="text-[10px]">ECOS {cng.poids_ecos}%</Badge>
              <Badge variant="outline" className="text-[10px]">Parcours {cng.poids_parcours}%</Badge>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detailed accordion */}
      <Accordion type="multiple" className="space-y-2">
        {/* Notation */}
        {notation && (
          <AccordionItem value="notation" className="border rounded-lg px-3">
            <AccordionTrigger className="text-sm py-2">
              <span className="flex items-center gap-2">
                <Target className="h-4 w-4" /> Notation
              </span>
            </AccordionTrigger>
            <AccordionContent className="text-xs space-y-2 pb-3">
              <div className="flex items-center justify-between">
                <span>Aptitudes cliniques</span>
                <Badge>{notation.aptitudes_cliniques_pct}%</Badge>
              </div>
              <p className="text-muted-foreground">{notation.clinique_notation}</p>
              <div className="flex items-center justify-between">
                <span>Communication</span>
                <Badge variant="secondary">{notation.communication_pct}%</Badge>
              </div>
              <p className="text-muted-foreground">{notation.communication_notation}</p>
              <div className="mt-2 p-2 bg-secondary/50 rounded text-muted-foreground">
                Domaine principal : {notation.domaine_principal_pct}% de la grille
                <br />
                Domaine secondaire : {notation.domaine_secondaire_pct}% de la grille
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* 11 Domains */}
        {domaines && (
          <AccordionItem value="domaines" className="border rounded-lg px-3">
            <AccordionTrigger className="text-sm py-2">
              <span className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" /> 11 Domaines d'évaluation
              </span>
            </AccordionTrigger>
            <AccordionContent className="text-xs space-y-2 pb-3">
              {domaines.domaines?.map((d: any) => (
                <button
                  key={d.id}
                  className={cn(
                    "flex gap-2 w-full text-left rounded-md p-1.5 transition-colors",
                    onDomainClick ? "hover:bg-primary/10 cursor-pointer" : ""
                  )}
                  onClick={() => onDomainClick?.(d.label)}
                  disabled={!onDomainClick}
                >
                  <Badge variant="outline" className="shrink-0 text-[10px] w-6 h-6 flex items-center justify-center p-0">
                    {d.id}
                  </Badge>
                  <div>
                    <p className="font-medium">{d.label}</p>
                    <p className="text-muted-foreground">{d.description}</p>
                  </div>
                </button>
              ))}
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Station types */}
        {types && (
          <AccordionItem value="types" className="border rounded-lg px-3">
            <AccordionTrigger className="text-sm py-2">
              <span className="flex items-center gap-2">
                <Users className="h-4 w-4" /> Types de station
              </span>
            </AccordionTrigger>
            <AccordionContent className="text-xs space-y-3 pb-3">
              {types.types?.map((t: any) => (
                <div key={t.id} className="p-2 bg-secondary/30 rounded">
                  <p className="font-medium">{t.label}</p>
                  <p className="text-muted-foreground mt-0.5">{t.description}</p>
                  <p className="text-primary mt-1">💡 {t.communication}</p>
                </div>
              ))}
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Communication grid */}
        {communication && (
          <AccordionItem value="communication" className="border rounded-lg px-3">
            <AccordionTrigger className="text-sm py-2">
              <span className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4" /> Grille communication (30%)
              </span>
            </AccordionTrigger>
            <AccordionContent className="text-xs space-y-3 pb-3">
              {communication.criteres?.map((c: any, i: number) => (
                <div key={i} className="space-y-1">
                  <p className="font-medium">{c.label}</p>
                  <div className="grid grid-cols-3 gap-1 text-[10px]">
                    <div className="p-1.5 rounded bg-destructive/10 text-destructive">
                      <p className="font-bold mb-0.5">0 pt</p>
                      {c.insuffisant}
                    </div>
                    <div className="p-1.5 rounded bg-orange-500/10 text-orange-600">
                      <p className="font-bold mb-0.5">0.5 pt</p>
                      {c.satisfaisant}
                    </div>
                    <div className="p-1.5 rounded bg-green-500/10 text-green-600">
                      <p className="font-bold mb-0.5">1 pt</p>
                      {c.remarquable}
                    </div>
                  </div>
                </div>
              ))}
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Tips */}
        {conseils && (
          <AccordionItem value="conseils" className="border rounded-lg px-3">
            <AccordionTrigger className="text-sm py-2">
              <span className="flex items-center gap-2">
                <Mic className="h-4 w-4" /> Conseils communication
              </span>
            </AccordionTrigger>
            <AccordionContent className="text-xs space-y-3 pb-3">
              <div>
                <p className="font-medium mb-1">🗣️ Avec un patient (PS)</p>
                <ul className="space-y-0.5">
                  {conseils.avec_patient?.map((c: string, i: number) => (
                    <li key={i} className="text-muted-foreground">✓ {c}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-medium mb-1">🩺 Avec un professionnel (PSS)</p>
                <ul className="space-y-0.5">
                  {conseils.avec_professionnel?.map((c: string, i: number) => (
                    <li key={i} className="text-muted-foreground">✓ {c}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-medium mb-1 text-destructive">⚠️ Pièges fréquents</p>
                <ul className="space-y-0.5">
                  {conseils.pieges_frequents?.map((c: string, i: number) => (
                    <li key={i} className="text-destructive/80">✗ {c}</li>
                  ))}
                </ul>
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Procedures */}
        {procedures && (
          <AccordionItem value="procedures" className="border rounded-lg px-3">
            <AccordionTrigger className="text-sm py-2">
              <span className="flex items-center gap-2">
                <Stethoscope className="h-4 w-4" /> Gestes & Procédures
              </span>
            </AccordionTrigger>
            <AccordionContent className="text-xs space-y-1 pb-3">
              <p className="text-muted-foreground mb-2">{procedures.note}</p>
              {procedures.gestes_obligatoires?.map((g: string, i: number) => (
                <p key={i}>🔧 {g}</p>
              ))}
            </AccordionContent>
          </AccordionItem>
        )}
      </Accordion>
    </div>
  );
}
