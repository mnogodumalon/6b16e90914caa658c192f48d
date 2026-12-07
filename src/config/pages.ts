/**
 * pages — the plan's DESIGNED public pages as data: ONE spec per page (`orchestrator/pagespec.py`), generated
 * from plan + structure. Its parts are in the plural (sources with their role, creates, selections,
 * counters, previews, extras); `src/config/entries.ts` and `src/config/lists.ts` are VIEWS of it.
 */
import type { PageSpec } from '@/lib/journey/pageSpec';

/** slug → the page's spec. Empty when the plan has no designed page shape. */
export const PAGES: Record<string, PageSpec> = {
  "tiere-vermittlung": {
    "slug": "tiere-vermittlung",
    "shape": "list",
    "frame": {
      "link": null
    },
    "sources": [
      {
        "role": "directory",
        "entity": "tiere",
        "columns": [
          "name",
          "tierart",
          "rasse",
          "geschlecht",
          "alter_geschaetzt",
          "charakter",
          "vertraeglich_kinder",
          "vertraeglich_katzen",
          "vertraeglich_hunde",
          "vermittlungsstatus"
        ],
        "title": "name",
        "filterable": [
          "tierart",
          "geschlecht",
          "vertraeglich_kinder",
          "vertraeglich_katzen",
          "vertraeglich_hunde",
          "vermittlungsstatus"
        ],
        "searchable": [
          "name",
          "rasse",
          "alter_geschaetzt",
          "charakter"
        ],
        "geo": null
      }
    ],
    "creates": [],
    "selections": [],
    "counters": [],
    "previews": [],
    "extras": [],
    "reads": {}
  },
  "adoptionsanfrage": {
    "slug": "adoptionsanfrage",
    "shape": "entry",
    "frame": {
      "link": {
        "name": "tier",
        "entity": "tiere",
        "labelField": "name"
      }
    },
    "sources": [],
    "creates": [
      {
        "role": "main",
        "entity": "adoptionsanfragen",
        "fields": [
          {
            "key": "vorname",
            "required": true
          },
          {
            "key": "nachname",
            "required": true
          },
          {
            "key": "telefon",
            "required": true
          },
          {
            "key": "email",
            "required": true
          },
          {
            "key": "wohnform",
            "required": true
          },
          {
            "key": "garten",
            "required": false
          },
          {
            "key": "vermieter_erlaubnis",
            "required": true,
            "when": {
              "field": "wohnform",
              "values": [
                "mietwohnung",
                "haus_miete"
              ],
              "op": "in"
            }
          },
          {
            "key": "andere_tiere",
            "required": false
          },
          {
            "key": "kinder_im_haushalt",
            "required": false
          },
          {
            "key": "kinder_alter",
            "required": false,
            "when": {
              "field": "kinder_im_haushalt",
              "values": [
                "true"
              ],
              "op": "in"
            }
          },
          {
            "key": "erfahrung",
            "required": false
          },
          {
            "key": "nachricht",
            "required": false
          },
          {
            "key": "datenschutz",
            "required": true
          }
        ],
        "systemFields": [],
        "deviceFields": [],
        "keyField": null,
        "linkRef": {
          "field": "tier",
          "preset": true
        },
        "shownRef": null
      }
    ],
    "selections": [],
    "counters": [],
    "previews": [],
    "extras": [],
    "reads": {},
    "choices": []
  }
};
