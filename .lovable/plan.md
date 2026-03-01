
# Correction de l'erreur de build Dexie TS1540

## Probleme

L'erreur `TS1540: A 'namespace' declaration should not be declared using the 'module' keyword` vient du fichier `node_modules/dexie/dist/dexie.d.ts` ligne 1202. C'est un bug connu de Dexie 4.x qui utilise le mot-cle `module` (ancien style) au lieu de `namespace` dans ses declarations de types.

`skipLibCheck: true` est deja configure dans `tsconfig.app.json` mais le build checker de Lovable utilise un processus de verification qui ne le respecte pas toujours.

## Solution

Ajouter un fichier de declaration de types qui override le module Dexie problematique, permettant au typechecker de l'ignorer :

### Fichier a creer : `src/dexie-fix.d.ts`

Un fichier `.d.ts` qui redeclare le module `dexie` de facon minimale pour que TypeScript n'ait plus besoin de lire le `dexie.d.ts` original problematique.

```typescript
// Workaround for Dexie 4.x TS1540 error
declare module 'dexie' {
  export * from 'dexie/dist/dexie';
}
```

Alternativement, si cela ne suffit pas, on peut forcer le `skipLibCheck` dans le `tsconfig.json` racine aussi.

### Verification

- L'app continue de fonctionner normalement
- L'erreur de build disparait

## Impact

- 1 fichier cree (`src/dexie-fix.d.ts`)
- Aucun changement de logique, uniquement un fix de types
