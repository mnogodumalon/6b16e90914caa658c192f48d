import { useMemo, useState } from 'react';
import { IconAlertTriangle, IconPaw, IconPlus, IconQrcode } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import { flowActionFor, countOf } from '@/config/plan';
import type { Tiere } from '@/types/app';
import { LOOKUP_OPTIONS } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import { formatDate, lookupKey } from '@/lib/formatters';
import { gruss, namen, undoToast, useClock } from '@/lib/polish';
import { tx, appLabel } from '@/i18n';
import { DashboardGrid } from '@/components/DashboardGrid';
import { WorkList } from '@/components/WorkList';
import { HeroBanner } from '@/components/HeroBanner';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { KanbanWidget, type KanbanCard } from '@/components/widgets/KanbanWidget';
import { AdoptionsanfrageQr, TiereVermittlungQr } from '@/components/widgets/JoinQr';
import { Button } from '@/components/ui/button';

const OPEN = ['neu', 'in_bearbeitung', 'besuch_vereinbart'];
const NEXT_REQUEST: Record<string, string> = { neu: 'in_bearbeitung', in_bearbeitung: 'besuch_vereinbart', besuch_vereinbart: 'angenommen' };
const NEXT_TIER: Record<string, string> = { in_pflege: 'vermittelbar', vermittelbar: 'reserviert', reserviert: 'vermittelt' };

export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { tiere } = data;
  const crud = useEntityCrud(data, {
    footer: (top) => {
      if (top.type === 'adoptionsanfragen') {
        const next = NEXT_REQUEST[lookupKey(top.record.fields.anfragestatus) ?? ''];
        const go = next ? flowActionFor('adoptionsanfragen', 'anfragestatus', top.record.record_id, next) : null;
        return go ? { label: tx('Anfrage weiterbearbeiten'), onClick: go } : undefined;
      }
      const next = NEXT_TIER[lookupKey(top.record.fields.vermittlungsstatus) ?? ''];
      const go = next ? flowActionFor('tiere', 'vermittlungsstatus', top.record.record_id, next) : null;
      return go ? { label: tx('Vermittlungsstatus weiterschalten'), onClick: go } : undefined;
    },
  });
  const anfragen = crud.enriched.adoptionsanfragen;
  const clock = useClock();
  const [tierFilter, setTierFilter] = useState<'aktiv' | 'vermittelbar' | 'reserviert' | 'in_pflege'>('aktiv');
  const [qrTier, setQrTier] = useState<string>('');

  const statusOf = (t: Tiere) => lookupKey(t.fields.vermittlungsstatus) ?? '';
  const count = (k: string) => tiere.filter(t => statusOf(t) === k).length;

  const neue = useMemo(
    () => anfragen.filter(a => lookupKey(a.fields.anfragestatus) === 'neu' || !a.fields.anfragestatus)
      .sort((a, b) => (a.createdat < b.createdat ? -1 : 1)),
    [anfragen],
  );
  const personOf = (a: { fields: { vorname?: string; nachname?: string } }) => `${a.fields.vorname ?? ''} ${a.fields.nachname ?? ''}`.trim();

  const columns = (LOOKUP_OPTIONS['adoptionsanfragen']?.anfragestatus ?? []).map(o => ({ key: o.key, label: o.label }));
  const cards: KanbanCard[] = [...anfragen]
    .sort((a, b) => (a.createdat < b.createdat ? 1 : -1))
    .map(a => ({
      id: `anfrage:${a.record_id}`,
      column: lookupKey(a.fields.anfragestatus) ?? 'neu',
      title: a.tierName || tx('Unbekanntes Tier'),
      subtitle: `${personOf(a)} · ${formatDate(a.createdat)}`,
      tone: lookupKey(a.fields.anfragestatus) === 'neu' || !a.fields.anfragestatus ? 'primary' : 'default',
    }));

  // Anfragen pro Tier (offene)
  const perTier = useMemo(() => {
    const m = new Map<string, typeof anfragen>();
    for (const a of anfragen) {
      if (!OPEN.includes(lookupKey(a.fields.anfragestatus) ?? 'neu')) continue;
      const id = extractRecordId(a.fields.tier);
      if (!id) continue;
      m.set(id, [...(m.get(id) ?? []), a]);
    }
    return [...m.entries()]
      .map(([id, list]) => ({ id, list, neu: list.filter(a => (lookupKey(a.fields.anfragestatus) ?? 'neu') === 'neu') }))
      .sort((x, y) => y.neu.length - x.neu.length || y.list.length - x.list.length);
  }, [anfragen]);

  const tierList = tiere
    .filter(t => (tierFilter === 'aktiv' ? ['vermittelbar', 'reserviert'].includes(statusOf(t)) : statusOf(t) === tierFilter))
    .sort((a, b) => (a.fields.name ?? '').localeCompare(b.fields.name ?? ''));

  const toggle = (k: typeof tierFilter) => setTierFilter(f => (f === k ? 'aktiv' : k));
  const hero = neue[0];
  const heroGo = hero ? flowActionFor('adoptionsanfragen', 'anfragestatus', hero.record_id, 'in_bearbeitung') : null;

  const context = neue.length > 0
    ? tx`Neu eingegangen: ${namen(neue.map(a => a.fields.vorname ?? ''))} — ${countOf('adoptionsanfragen', neue.length, appLabel('adoptionsanfragen'))} warten auf dich.`
    : perTier.length > 0
      ? tx`Offene Anfragen laufen für ${namen(perTier.map(p => tiere.find(t => t.record_id === p.id)?.fields.name ?? ''))}.`
      : tx`Keine offenen Anfragen — ${namen(tiere.filter(t => statusOf(t) === 'vermittelbar').map(t => t.fields.name ?? ''))} suchen ein Zuhause.`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{gruss(clock)}</h1>
          <p className="text-sm text-muted-foreground">{context}</p>
        </div>
        {crud.tiere.canWrite && (
          <Button onClick={() => crud.tiere.openCreate({ vermittlungsstatus: 'in_pflege' })}>
            <IconPlus size={16} className="shrink-0" />
            <span>{tx('Neues Tier')}</span>
          </Button>
        )}
      </div>

      <DashboardGrid
        variant="wide"
        hero={hero && (
          <HeroBanner
            icon={<IconAlertTriangle size={18} />}
            action={heroGo
              ? { label: tx('In Bearbeitung nehmen'), onClick: heroGo }
              : { label: tx('Anfrage öffnen'), onClick: () => crud.adoptionsanfragen.openDetail(hero) }}
          >
            <b>{personOf(hero)}</b> {tx('möchte')} <b>{hero.tierName}</b> {tx('adoptieren — wartet seit')} {formatDate(hero.createdat)}.
          </HeroBanner>
        )}
        kpis={(
          <StatStrip>
            <StatStripItem title={tx('Vermittelbar')} value={count('vermittelbar')} tone="primary"
              onClick={() => toggle('vermittelbar')} active={tierFilter === 'vermittelbar'} />
            <StatStripItem title={tx('Reserviert')} value={count('reserviert')}
              onClick={() => toggle('reserviert')} active={tierFilter === 'reserviert'} />
            <StatStripItem title={tx('In Pflege')} value={count('in_pflege')}
              onClick={() => toggle('in_pflege')} active={tierFilter === 'in_pflege'} />
          </StatStrip>
        )}
        primary={(
          <KanbanWidget
            cards={cards}
            columns={columns}
            defaultCollapsed={['angenommen', 'abgelehnt']}
            onCardClick={c => {
              const r = anfragen.find(a => `anfrage:${a.record_id}` === c.id);
              if (r) crud.adoptionsanfragen.openDetail(r);
            }}
            onCardMove={(id, col) => {
              const go = flowActionFor('adoptionsanfragen', 'anfragestatus', id.split(':')[1], col);
              if (go) { go(); undoToast(tx('Im Ablauf bestätigen')); return; }
              return tx('Dieser Statuswechsel ist nur über den Ablauf möglich.');
            }}
            onAddCard={crud.adoptionsanfragen.canWrite
              ? col => crud.adoptionsanfragen.openCreate({ anfragestatus: col })
              : undefined}
          />
        )}
        aside={(
          <>
            <WorkList
              title={tx('Anfragen pro Tier')}
              items={perTier.map(p => {
                const t = tiere.find(x => x.record_id === p.id);
                const oldest = p.neu[0];
                const go = oldest ? flowActionFor('adoptionsanfragen', 'anfragestatus', oldest.record_id, 'in_bearbeitung') : null;
                return {
                  id: p.id,
                  title: t?.fields.name ?? p.list[0].tierName,
                  secondLine: (
                    <>
                      {p.neu.length > 0 && <span className="font-medium text-primary">{countOf('adoptionsanfragen', p.neu.length, tx('Neue'))} · </span>}
                      <span className="text-muted-foreground">{tx`${p.list.length} offen`}</span>
                    </>
                  ),
                  action: go ? { label: tx('Prüfen'), onClick: go } : undefined,
                };
              })}
              onItemClick={id => { const t = tiere.find(x => x.record_id === id); if (t) crud.tiere.openDetail(t); }}
              empty={{ text: tx('Keine offenen Anfragen — neue erscheinen hier, sobald jemand ein Tier anfragt.') }}
            />
            <WorkList
              title={tierFilter === 'aktiv' ? tx('Vermittelbare & reservierte Tiere') : tx('Gefilterte Tiere')}
              items={tierList.map(t => {
                const st = statusOf(t);
                const next = NEXT_TIER[st];
                const go = next ? flowActionFor('tiere', 'vermittlungsstatus', t.record_id, next) : null;
                return {
                  id: t.record_id,
                  title: t.fields.name ?? '—',
                  secondLine: (
                    <>
                      <span className={st === 'reserviert' ? 'font-medium text-amber-600' : 'font-medium text-emerald-600'}>
                        {t.fields.vermittlungsstatus?.label}
                      </span>
                      <span className="text-muted-foreground"> · {t.fields.tierart?.label}{t.fields.rasse ? ` · ${t.fields.rasse}` : ''}</span>
                    </>
                  ),
                  action: go ? { label: next === 'reserviert' ? tx('Reservieren') : next === 'vermittelt' ? tx('Vermittelt') : tx('Vermittelbar'), onClick: go } : undefined,
                };
              })}
              max={8}
              onItemClick={id => { const t = tiere.find(x => x.record_id === id); if (t) crud.tiere.openDetail(t); }}
              empty={{ text: tx('Gerade keine Tiere in dieser Gruppe.'), action: crud.tiere.canWrite ? { label: tx('Neues Tier'), onClick: () => crud.tiere.openCreate({ vermittlungsstatus: 'vermittelbar' }) } : undefined }}
            />
            <div className="rounded-2xl bg-card shadow-sm p-4 space-y-3 overflow-hidden">
              <div className="flex items-center gap-2 font-semibold">
                <IconQrcode size={18} className="shrink-0 text-muted-foreground" />
                <span>{tx('QR-Code für den Zwinger')}</span>
              </div>
              <select
                value={qrTier}
                onChange={e => setQrTier(e.target.value)}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              >
                <option value="">{tx('Alle Tiere (Webseite)')}</option>
                {[...tiere].sort((a, b) => (a.fields.name ?? '').localeCompare(b.fields.name ?? '')).map(t => (
                  <option key={t.record_id} value={t.record_id}>{t.fields.name}</option>
                ))}
              </select>
              <div className="flex justify-center">
                {qrTier ? <AdoptionsanfrageQr recordId={qrTier} size={160} /> : <TiereVermittlungQr size={160} />}
              </div>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <IconPaw size={14} className="shrink-0" />
                {qrTier ? tx('Führt direkt zur Anfrage für dieses Tier.') : tx('Führt zur Tierliste auf der Webseite.')}
              </p>
            </div>
          </>
        )}
      />
      {crud.surfaces}
    </div>
  );
}
