// Auto-generated. Per-entity form-enhancements config for "Tiere".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["name", {"row": ["tierart", "geschlecht"], "cols": "1fr 1fr"}, {"row": ["rasse", "alter_geschaetzt"], "cols": "2fr 1fr"}, {"row": ["vermittlungsstatus", "herkunft"], "cols": "1fr 1fr"}, "vertraeglich_kinder", {"row": ["vertraeglich_katzen", "vertraeglich_hunde"], "cols": "1fr 1fr"}, "charakter", "tierarztbefunde"],
  defaults: {
    'vermittlungsstatus': { kind: 'lookup', key: 'in_pflege', label: 'In Pflege' },
  },
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
