/**
 * useTiereVermittlungPage — the workings of the public list page „tiere-vermittlung“, generated from the plan.
 *
 * Zeigt alle vermittelbaren und reservierten Tiere als Karten mit Foto. Reservierte Tiere tragen den deutlichen Hinweis „reserviert“. Besucher filtern nach Tierart. Interne Felder wie Tierarztbefunde und Herkunft erscheinen nie.
 *
 * A surface draws what this returns and nothing else: it loads no config, makes no port and
 * reads nothing itself.
 *
 * States: loading · unavailable (not published, or the list could not be read — `retry`) · ready.
 */
import { usePublicList, type PublicListView } from '@/lib/journey/usePublicList';
import type { PublicPageBase } from '@/lib/journey/usePublicPage';
import { usePageFrame } from '@/lib/journey/pageFrame';
import { useCounters, type Counters } from '@/lib/journey/useCounters';
import { LISTS } from '@/config/lists';
import { PAGES } from '@/config/pages';
import { LIST_DESIGNS } from '@/config/designs';

export const TiereVermittlungSlug = 'tiere-vermittlung';

export interface TiereVermittlungPage {
  state: 'loading' | 'unavailable' | 'ready';
  /** the page's own title (Seitenverwaltung) */
  heading: string;
  lead: string;
  list: PublicListView;
  /** the display counters per listed record („noch 7 frei“) — empty without a count source */
  counters: Counters;
  retry(): void;
  base: PublicPageBase;
}

export function useTiereVermittlungPage(): TiereVermittlungPage {
  // the frame (base, door, link); a list page has no link record of its own to read
  const { base } = usePageFrame(TiereVermittlungSlug, null);
  const design = LIST_DESIGNS[TiereVermittlungSlug];
  const list = usePublicList({ port: base.port, spec: LISTS[TiereVermittlungSlug], search: design.search, filters: design.filters, linkedId: base.linkedId });
  const counters = useCounters(base.port, PAGES[TiereVermittlungSlug]);
  const state = base.status === 'loading' || base.status === 'missing-link' ? (base.status === 'loading' ? 'loading' : 'unavailable')
    : base.status === 'unavailable' ? 'unavailable'
      : list.status === 'loading' ? 'loading'
        : list.status === 'error' ? 'unavailable' : 'ready';
  return { state, heading: base.title, lead: base.description, list, counters, retry: () => { list.reload(); counters.reload(); }, base };
}
