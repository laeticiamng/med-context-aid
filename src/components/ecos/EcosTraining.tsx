import { FicheSDD } from '@/lib/ecos-types';

export function EcosTraining({ fichesSDD }: { fichesSDD: FicheSDD[] }) {
  return (
    <div className="flex flex-1 items-center justify-center p-4">
      <div className="text-center space-y-2">
        <p className="text-2xl">🏋️</p>
        <p className="text-muted-foreground text-sm">Module d'entraînement ECOS</p>
        <p className="text-xs text-muted-foreground">Bientôt disponible — Simulateur de stations avec timer, grilles d'évaluation et correction détaillée</p>
        <p className="text-xs text-muted-foreground">{fichesSDD.filter(f => f.scenariosExemples.length > 0).length} scénarios disponibles</p>
      </div>
    </div>
  );
}
