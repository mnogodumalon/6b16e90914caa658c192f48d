/**
 * Anfrage bearbeiten — 4-Schritt-Wizard: Adoptionsanfrage entscheiden.
 * Steps: 1) Offene Anfrage wählen → 2) Anfragestatus setzen → 3) Vermittlungsstatus des Tieres (bei Annahme) → 4) Prüfen & speichern.
 * Reads: adoptionsanfragen, tiere. Writes: adoptionsanfragen (anfragestatus), tiere (vermittlungsstatus) via useAnfrageBearbeitenFlow.
 * Composes: IntentWizardShell, EntitySelectStep, Bound, StepNav, SummaryStep, SuccessStep.
 */
import { useState } from 'react';
import { IntentWizardShell, WizardStep } from '@/components/blocks/IntentWizardShell';
import { EntitySelectStep } from '@/components/blocks/EntitySelectStep';
import { Bound } from '@/components/blocks/Bound';
import { StepNav } from '@/components/blocks/StepNav';
import { SummaryStep } from '@/components/blocks/SummaryStep';
import { SuccessStep } from '@/components/blocks/SuccessStep';
import { fieldText, fieldLookup, fieldRef } from '@/lib/journey';
import { useAnfrageBearbeitenFlow } from '@/lib/journey/flows/AnfrageBearbeiten';
import { tx } from '@/i18n';

export default function AnfrageBearbeitenPage() {
  const [step, setStep] = useState(1);
  const flow = useAnfrageBearbeitenFlow({
    steps: { adoptionsanfragen: 1, anfragestatus: 2, tiere: 3, vermittlungsstatus: 3 },
    where: {
      adoptionsanfragen: r => {
        const key = fieldLookup(r, 'anfragestatus')?.key;
        return key !== 'angenommen' && key !== 'abgelehnt';
      },
    },
    items: {
      adoptionsanfragen: (r, ctx) => ({
        id: r.id,
        title: `${fieldText(r, 'vorname')} ${fieldText(r, 'nachname')}`.trim(),
        subtitle: [ctx.ref('tier'), fieldText(r, 'email'), fieldText(r, 'telefon')].filter(Boolean).join(' · '),
        status: fieldLookup(r, 'anfragestatus') ?? undefined,
      }),
      tiere: r => ({
        id: r.id,
        title: fieldText(r, 'name'),
        subtitle: fieldLookup(r, 'tierart')?.label,
        status: fieldLookup(r, 'vermittlungsstatus') ?? undefined,
      }),
    },
  });

  const anfragePick = flow.pick('adoptionsanfragen');
  const tierPick = flow.pick('tiere');

  const onPickAnfrage = (id: string) => {
    anfragePick.onSelect(id);
    // the animal the request is about is the one whose status may change
    const rec = flow.picks.adoptionsanfragen.recordOf(id);
    const tierId = rec ? fieldRef(rec, 'tier') : null;
    if (tierId) tierPick.onSelect(tierId);
  };

  return (
    <IntentWizardShell
      title={tx('Anfrage bearbeiten')}
      currentStep={step}
      onStepChange={setStep}
      forms={flow.formList}
      draftKey={flow.draftKey}
      intro={{
        description: tx('Eine offene Adoptionsanfrage entscheiden und das Tier anpassen.'),
        needs: [tx('Die Entscheidung des Teams')],
      }}
    >
      <WizardStep label={tx('Anfrage')} description={tx('Welche offene Adoptionsanfrage willst du bearbeiten?')}>
        <EntitySelectStep
          {...flow.picks.adoptionsanfragen.select}
          selectedId={anfragePick.selectedId}
          onSelect={onPickAnfrage}
          avatar="initials"
          searchPlaceholder={tx('Name der Interessentin oder des Interessenten …')}
          emptyText={tx('Zurzeit ist keine Anfrage offen.')}
        />
      </WizardStep>

      <WizardStep label={tx('Anfragestatus')} description={tx('Wie geht es mit dieser Anfrage weiter?')} needs={['adoptionsanfragen']}>
        <div className="space-y-4">
          <Bound form={flow.forms.adoptionsanfragen} name="anfragestatus" />
          <StepNav
            onBack={() => setStep(1)}
            onNext={() => flow.validateStep(2)}
            nextStepLabel={tx('Tier')}
          />
        </div>
      </WizardStep>

      <WizardStep
        label={tx('Tier')}
        description={tx('Bei Annahme: Setze das Tier auf „Reserviert“ oder „Vermittelt“. Sonst lass es unverändert.')}
        needs={['adoptionsanfragen']}
      >
        <div className="space-y-4">
          <EntitySelectStep
            {...flow.picks.tiere.select}
            selectedId={tierPick.selectedId}
            onSelect={tierPick.onSelect}
            create={false}
            searchPlaceholder={tx('Tiername …')}
          />
          <Bound form={flow.forms.tiere} name="vermittlungsstatus" />
          <StepNav
            onBack={() => setStep(2)}
            onNext={() => flow.validateStep(3)}
            nextStepLabel={tx('Prüfen')}
          />
        </div>
      </WizardStep>

      <WizardStep label={tx('Prüfen')}>
        {!flow.submit.done && (
          <SummaryStep
            forms={flow.formList}
            submit={flow.submit}
            whatHappensNext={tx('Der Anfragestatus und, falls gesetzt, der Vermittlungsstatus des Tieres werden sofort gespeichert.')}
          />
        )}
      </WizardStep>

      {flow.submit.result && (
        <SuccessStep
          result={flow.submit.result}
          forms={flow.formList}
          submit={flow.submit}
          undo={flow.undo}
          actions={{ copy: false, print: false }}
          next={[
            { label: tx('Weitere Anfrage bearbeiten'), onClick: () => { flow.reset(); setStep(1); } },
            { label: tx('Zum Dashboard'), href: '#/' },
          ]}
        />
      )}
    </IntentWizardShell>
  );
}
