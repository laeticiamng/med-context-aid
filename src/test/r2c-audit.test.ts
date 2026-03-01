import { describe, it, expect } from 'vitest';
import { DEFAULT_SDD_TO_R2C_ITEMS, getCoveredItemNumbers } from '../lib/r2c-items-connaissance';

describe('DEFAULT_SDD_TO_R2C_ITEMS audit', () => {
  const coveredItems = new Set(getCoveredItemNumbers());

  // Collect all referenced items
  const allRefs: { sdd: number; item: number }[] = [];
  for (const [sdd, items] of Object.entries(DEFAULT_SDD_TO_R2C_ITEMS)) {
    for (const item of items) {
      allRefs.push({ sdd: Number(sdd), item });
    }
  }

  it('should list all items referenced but missing from ITEMS_CONNAISSANCE_DB', () => {
    const missing = allRefs.filter(r => !coveredItems.has(r.item));
    
    if (missing.length > 0) {
      const grouped: Record<number, number[]> = {};
      for (const { sdd, item } of missing) {
        if (!grouped[item]) grouped[item] = [];
        grouped[item].push(sdd);
      }
      
      console.log('\n=== MISSING ITEMS AUDIT ===');
      console.log(`Total missing references: ${missing.length}`);
      console.log(`Unique missing item numbers: ${Object.keys(grouped).length}`);
      console.log('\nMissing item → SDDs referencing it:');
      for (const [item, sdds] of Object.entries(grouped).sort((a, b) => Number(a[0]) - Number(b[0]))) {
        console.log(`  Item ${item} → SDD ${sdds.join(', ')}`);
      }
    }
    
    // Print the report but don't fail - this is an audit
    console.log(`\nTotal references: ${allRefs.length}`);
    console.log(`Valid references: ${allRefs.length - missing.length}`);
    console.log(`Missing references: ${missing.length}`);
    
    // Actually expect no missing for a passing test
    expect(missing.map(m => `SDD ${m.sdd} → Item ${m.item}`)).toEqual([]);
  });

  it('should not reference SDD numbers outside valid range 1-356', () => {
    const invalid = Object.keys(DEFAULT_SDD_TO_R2C_ITEMS).map(Number).filter(n => n < 1 || n > 356);
    expect(invalid).toEqual([]);
  });

  it('should not reference item numbers outside valid range 1-367', () => {
    const invalid = allRefs.filter(r => r.item < 1 || r.item > 367);
    expect(invalid.map(r => `SDD ${r.sdd} → Item ${r.item}`)).toEqual([]);
  });

  it('should not have duplicate items within a single SDD mapping', () => {
    const dupes: string[] = [];
    for (const [sdd, items] of Object.entries(DEFAULT_SDD_TO_R2C_ITEMS)) {
      const seen = new Set<number>();
      for (const item of items) {
        if (seen.has(item)) dupes.push(`SDD ${sdd} has duplicate item ${item}`);
        seen.add(item);
      }
    }
    expect(dupes).toEqual([]);
  });
});
