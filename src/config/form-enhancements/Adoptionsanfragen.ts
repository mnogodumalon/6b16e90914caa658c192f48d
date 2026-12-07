// Auto-generated. Per-entity form-enhancements config for "Adoptionsanfragen".
// Written by the backend form polish (app/services/form_polish.py) from the
// generator's manifest; scripts/parse-formulas.mjs expands the formula strings.
// Schema: see ./types.ts.

import type { FormEnhancements } from './types';

export const formEnhancements: FormEnhancements = {
  fieldOrder: ["tier", {"row": ["vorname", "nachname"]}, {"row": ["telefon", "email"], "cols": "1fr 1fr"}, "wohnform", {"row": ["garten", "vermieter_erlaubnis"], "cols": "1fr 1fr"}, {"row": ["kinder_im_haushalt", "kinder_alter"], "cols": "1fr 1fr"}, "anfragestatus", "andere_tiere", "erfahrung", "nachricht", "datenschutz"],
  defaults: {
    'anfragestatus': { kind: 'lookup', key: 'neu', label: 'Neu' },
  },
  computed: {},
};

export const computedDeps: Record<string, string[]> = {};
export const computedApplookupRefs: Record<string, {lookupKey: string}[]> = {};
