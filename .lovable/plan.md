

# Augmenter le delai minimum du loading state a 500ms

## Modification unique

**Fichier** : `src/hooks/use-sdd-seed.ts`, ligne 35-36

Changer le delai de 400ms a 500ms dans le `Promise.all` du hook `useSddSeed` :

```
// Avant
Promise.all([seedPromise, new Promise(r => setTimeout(r, 400))]).then(() => setReady(true));

// Apres
Promise.all([seedPromise, new Promise(r => setTimeout(r, 500))]).then(() => setReady(true));
```

Cela garantit que le spinner de chargement reste visible au moins 500ms, meme si le seed IndexedDB est quasi instantane (cas ou la base est deja remplie).

