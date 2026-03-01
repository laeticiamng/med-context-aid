
# Ajout des attendus d'apprentissage, competences generiques et items de connaissance R2C

## Contexte

Actuellement, chaque fiche SDD stocke uniquement `itemsR2C: number[]` (liste de numeros d'items) sans aucun detail. Il manque :

1. **Attendus d'apprentissage** par famille de SDD (ce que l'etudiant doit savoir faire pour chaque SDD)
2. **Competences generiques** (clinicien, communicateur, cooperateur, acteur de sante publique, praticien reflexif, scientifique, responsable ethique/deontologique)
3. **Items de connaissance** (Rang A et Rang B) -- les lignes detaillees de connaissances du referentiel R2C rattachees a chaque item

Le referentiel officiel (Annexe 1 de l'arrete du 8 avril 2013 modifie) structure les items par domaines avec des tableaux Rang/Rubrique/Intitule. Chaque SDD est liee a un ou plusieurs items R2C, et chaque item contient des dizaines d'items de connaissance.

## Plan d'implementation

### 1. Enrichir le modele de donnees (FicheSDD)

Ajouter 3 nouveaux champs au type `FicheSDD` dans `src/lib/ecos-types.ts` :

```typescript
// Nouveaux champs R2C
attendusApprentissage: string[];           // Ex: "Savoir diagnostiquer une fievre"
competencesGeneriques: CompetenceGenerique[];
itemsConnaissanceR2C: ItemConnaissanceR2C[];
```

Ajouter de nouvelles interfaces :

```typescript
interface CompetenceGenerique {
  code: string;  // 'clinicien' | 'communicateur' | etc.
  label: string;
}

interface ItemConnaissanceR2C {
  itemNumero: number;     // N° de l'item R2C (1 a 367)
  itemTitre: string;
  rang: 'A' | 'B';
  rubrique: string;       // Ex: "Definition", "Prise en charge"
  intitule: string;       // Ex: "Connaitre la definition de..."
}
```

### 2. Mettre a jour Dexie (IndexedDB) -- version 5

Dans `src/lib/db.ts`, ajouter une version 5 du schema pour supporter les nouveaux champs (pas besoin de nouvel index, les champs sont des arrays/objects stockes inline).

### 3. Creer le referentiel R2C statique

Nouveau fichier `src/lib/r2c-referentiel.ts` contenant :

- Les 7 **competences generiques** officielles avec leurs descriptions
- Les **attendus d'apprentissage** par famille de SDD (extraits de l'arrete)
- Un mapping **SDD -> Items R2C** avec pour chaque item ses lignes de connaissance Rang A/B

Ce fichier sera volumineux mais necessaire pour un contenu 100% complet hors-ligne. On le structurera en 2 sous-fichiers si besoin :
- `src/lib/r2c-competences.ts` -- les 7 competences + attendus par famille
- `src/lib/r2c-items-connaissance.ts` -- mapping items -> connaissances Rang A/B

### 4. Enrichir le seed via l'edge function

Modifier `supabase/functions/enrich-sdd/index.ts` pour que l'enrichissement IA genere egalement :
- Les attendus d'apprentissage specifiques a la SDD
- Les competences generiques mobilisees
- Les items de connaissance Rang A et B rattaches

Ajouter ces champs dans le schema `tools` de l'appel IA.

### 5. Mettre a jour l'affichage dans SddDetailView

Ajouter 3 nouvelles sections dans `src/components/ecos/SddDetailView.tsx` :

- **Attendus d'apprentissage** -- liste a puces avec icone cible
- **Competences generiques** -- badges colores pour chaque competence mobilisee
- **Items de connaissance R2C** -- tableau Rang A (vert) / Rang B (bleu) groupes par rubrique, avec filtrage possible

### 6. Mettre a jour le seed initial

Modifier `src/hooks/use-sdd-seed.ts` pour :
- Injecter les attendus/competences/items depuis le referentiel statique lors du seeding initial
- Fusionner ces donnees avec les fiches existantes si la base est deja seedee

### 7. Enrichir le Dashboard avec les nouvelles metriques

Dans `src/components/ecos/EcosDashboard.tsx`, ajouter :
- Progression par competence generique (7 barres)
- Couverture des items Rang A vs Rang B

### 8. Corriger le build error Dexie

Le typecheck error `TS1540` dans `dexie.d.ts` sera corrige en ajoutant `skipLibCheck: true` dans `tsconfig.app.json`.

## Details techniques

| Fichier | Action |
|---------|--------|
| `src/lib/ecos-types.ts` | Ajouter interfaces + champs au modele |
| `src/lib/db.ts` | Version 5 schema Dexie |
| `src/lib/r2c-competences.ts` | Nouveau -- 7 competences + attendus par famille |
| `src/lib/r2c-items-connaissance.ts` | Nouveau -- mapping items R2C -> connaissances |
| `supabase/functions/enrich-sdd/index.ts` | Enrichir le schema tool_call IA |
| `src/components/ecos/SddDetailView.tsx` | 3 nouvelles sections UI |
| `src/hooks/use-sdd-seed.ts` | Injection referentiel au seeding |
| `src/components/ecos/EcosDashboard.tsx` | Metriques competences/items |
| `tsconfig.app.json` | Fix skipLibCheck |

## Sequencage

1. Fix build error (tsconfig)
2. Types + interfaces
3. Referentiel statique (fichiers de donnees)
4. Schema Dexie v5
5. Seed hook
6. Edge function enrichissement
7. UI SddDetailView
8. Dashboard metriques
