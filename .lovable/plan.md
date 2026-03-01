

# Correction des mappings R2C pour SDD 42, 44 et 50

## Probleme identifie

Trois SDD ont des mappings R2C incorrects dans `DEFAULT_SDD_TO_R2C_ITEMS` (fichier `src/lib/r2c-items-connaissance.ts`).

## Corrections a appliquer

### Fichier : `src/lib/r2c-items-connaissance.ts`

Ligne 463-464 du mapping `DEFAULT_SDD_TO_R2C_ITEMS` :

| SDD | Titre officiel | Mapping actuel | Mapping corrige | Justification |
|-----|---------------|---------------|----------------|---------------|
| 42 | Hypertension arterielle | `[221, 222]` | `[221, 219]` | Item 222 n'existe pas dans la base R2C. Item 219 (FDRCV) est pertinent pour l'HTA |
| 44 | Hyperthermie / fievre | `[151, 155, 158]` | `[144]` | Item 151 = pneumologie (hors sujet). Items 155/158 inexistants. Item 144 = "Fievre aigue" = le bon item |
| 50 | Malaise / perte de connaissance | `[338]` | `[340]` | Item 338 = confusion/coma. Item 340 = "Malaise, perte de connaissance, crise comitiale" = le bon item |

### Detail technique

Modification sur les lignes 463-464 :

Avant :
```
42: [221, 222], 43: [328],
44: [151, 155, 158], 47: [276, 277], 49: [75], 50: [338],
```

Apres :
```
42: [221, 219], 43: [328],
44: [144], 47: [276, 277], 49: [75], 50: [340],
```

Aucune autre modification necessaire. Les items 219, 144 et 340 existent deja dans `ITEMS_CONNAISSANCE_DB` avec leur contenu complet.

