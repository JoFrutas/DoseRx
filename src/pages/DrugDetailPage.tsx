import { RecordTools } from '../components/Reading'
import { ClinicalSection } from '../components/ClinicalSection'
import { useCalculatorFlowCopy } from '../components/CalculatorFlow'
import { DoseAdjustmentList } from '../components/DoseAdjustmentList'
import { DrugCalculators } from '../components/DrugCalculators'
import { Icon } from '../components/Icon'
import { SafetyBanner } from '../components/SafetyBanner'
import { SourceLinks } from '../components/SourceLinks'
import { ValidationBadge } from '../components/ValidationBadge'
import { useI18n } from '../i18n/I18nContext'
import { categoryHref, drugHref, homeHref } from '../lib/routes'
import { getDoseCompanion } from '../lib/doseAvailability'
import { NotFoundPage } from './NotFoundPage'

// These sources explain restrictions. They never qualify as a dosing recommendation.
const restrictions:Record<string,string> = {
  'trometamol-tham':'https://www.pfizermedical.com/tham/dosage-admin',
  'insulina-glulisina':'https://www.medicines.org.uk/emc/product/8094/smpc',
  'insulina-detemir':'https://www.ema.europa.eu/en/medicines/human/shortages/novonordisk-insulin-human-insulin-various-short-rapid-intermediate-mixed-long-acting-forms',
  'bezlotoxumab':'https://www.ema.europa.eu/en/medicines/human/EPAR/zinplava',
  'acido-para-aminossalicilico':'https://www.ema.europa.eu/en/medicines/human/EPAR/granupas',
  'lidocaina-intravenosa':'https://pubmed.ncbi.nlm.nih.gov/33141959/',
  'ribavirina':'https://dailymed.nlm.nih.gov/dailymed/getFile.cfm?setid=adf16e64-345f-469a-b987-3fbdd17e0ac2&type=pdf',
  'concentrado-de-complexo-protrombinico':'https://www.ncbi.nlm.nih.gov/books/NBK619233/table/ch3.tab45/?report=objectonly',
  'plasma-fresco-congelado':'https://www.nice.org.uk/guidance/ng24/chapter/recommendations',
}

interface DrugDetailPageProps {
  drugId: string
}

export function DrugDetailPage({ drugId }: DrugDetailPageProps) {
  const { categories: localizedCategories, drugs, ui, language } = useI18n()
  const flow = useCalculatorFlowCopy()
  const drug = drugs.find((candidate) => candidate.id === drugId)
  if (!drug) return <NotFoundPage />
  const doseCompanion = getDoseCompanion(drug.id, drugs)

  const categories = drug.categoryIds
    .map((categoryId) => localizedCategories.find((category) => category.id === categoryId))
    .filter((category) => category !== undefined)
  const verificationLabels = {
    'not-compared': ui.verificationNotCompared,
    consensus: ui.verificationConsensus,
    'context-dependent': ui.verificationContext,
    conflict: ui.verificationConflict,
  }

  return (
    <main className="content-width page-content drug-detail">
      <nav className="breadcrumbs" aria-label={ui.summary}>
        <a href={homeHref}>{ui.home}</a>
        <span>/</span>
        {categories[0] && <a href={categoryHref(categories[0].id)}>{categories[0].shortName}</a>}
        <span>/</span>
        <span aria-current="page">{drug.name}</span>
      </nav>

      <section className="drug-hero">
        <div className="drug-hero__mark">Rx</div>
        <div className="drug-hero__main">
          <div className="drug-hero__status">
            <ValidationBadge status={drug.validationStatus} confidence={drug.confidence} />
          </div>
          <h1>{drug.name}</h1>
          <p>{drug.references[0]?.id==='review-'+drug.id ? drug.indications[0] : drug.drugClass}</p>
          {drug.validationStatus !== 'catalog-only' && Boolean(drug.calculators?.length) && (
            <button className="primary-button calculator-shortcut" type="button" onClick={() => {
              const section = document.getElementById('drug-calculators')
              section?.focus({ preventScroll: true })
              section?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }}>{flow.shortcut} ↓</button>
          )}
          <div className="drug-hero__tags">
            {categories.map((category) => (
              <a key={category.id} href={categoryHref(category.id)}>{category.shortName}</a>
            ))}
          </div>
        </div>
        <a className="back-link drug-hero__back" href={categories[0] ? categoryHref(categories[0].id) : homeHref}>
          <Icon name="arrow-left" size={18} /> {ui.back}
        </a>
      </section>

      <RecordTools drug={drug} />
      {drug.validationStatus === 'source-linked' && <SafetyBanner status="source-linked" />}
      {drug.validationStatus === 'catalog-only' && <>
        <SafetyBanner status="catalog-only" />
        <p className="gap-reason"><strong>{ui.reviewNotes}</strong> {drug.reviewNotes[0]}{' '}
          {restrictions[drug.id] && <a target="_blank" rel="noreferrer" href={restrictions[drug.id]}>{ui.openSource} ↗</a>}
        </p>
        <p className="dose-companion">
          {{pt:'Sem posologia nesta ficha. Consulte o RCM português pela substância ativa e confirme a apresentação.',en:'No dosing here. Search the Portuguese SmPC database by active substance and check the formulation.',es:'Sin posología en esta ficha. Consulte la ficha técnica portuguesa por principio activo y confirme la presentación.'}[language??'pt']}{' '}
          <a target="_blank" rel="noopener noreferrer" href="https://extranet.infarmed.pt/INFOMED-fo/">INFOMED · INFARMED</a>
        </p>
      </>}
      {doseCompanion && <p className="dose-companion">{ui.doseCompanion}{' '}
        <a href={drugHref(doseCompanion.id)}>{doseCompanion.name}</a>
      </p>}

      <div className={`detail-layout${drug.validationStatus === 'catalog-only' ? ' detail-layout--catalog' : ''}`}>
        <aside className="detail-summary">
          <section>
            <span className="eyebrow">{ui.summary}</span>
            <dl>
              <div><dt>{ui.lastReview}</dt><dd>{drug.lastReviewedAt ?? '—'}</dd></div>
              <div><dt>{ui.priority}</dt><dd>{drug.priority}</dd></div>
              <div><dt>{ui.subcategories}</dt><dd>{drug.subcategories.join('; ') || '—'}</dd></div>
              <div><dt>{ui.references}</dt><dd>{drug.references.length}</dd></div>
              <div><dt>{ui.aliases}</dt><dd>{drug.aliases.join(', ') || '—'}</dd></div>
              <div><dt>{ui.routes}</dt><dd>{drug.routes.join('; ')}</dd></div>
            </dl>
          </section>
          <section className="review-note">
            <strong>{ui.reviewNotes}</strong>
            <ul>
              {drug.reviewNotes.slice(drug.validationStatus==='catalog-only'?1:0).map((note) => <li key={note}>{note}</li>)}
            </ul>
          </section>
          {drug.verification && (
            <section className={`verification-note verification-note--${drug.verification.status}`}>
              <strong>{verificationLabels[drug.verification.status]}</strong>
              <span>{drug.verification.comparedSourceIds.length} {ui.sourcesCompared} · {drug.verification.reviewedAt}</span>
              <p><b>{ui.scope}:</b> {drug.verification.scope}</p>
              <p>{drug.verification.summary}</p>
              {drug.verification.discrepancies.length > 0 && (
                <ul>
                  {drug.verification.discrepancies.map((item) => <li key={item}>{item}</li>)}
                </ul>
              )}
            </section>
          )}
        </aside>

        {drug.validationStatus !== 'catalog-only' && <div className="detail-sections">
          {drug.calculators && drug.calculators.length > 0 && (
            <ClinicalSection id="drug-calculators" title={ui.calculatorsTitle} eyebrow={ui.calculatorsEyebrow}>
              <p className="calculator-intro">{ui.calculatorsIntro}</p>
              <DrugCalculators calculators={drug.calculators} references={drug.references} />
            </ClinicalSection>
          )}

          <ClinicalSection title={ui.indicationsTitle} eyebrow={ui.indicationsEyebrow}>
            <ul className="plain-list">
              {drug.indications.map((indication) => <li key={indication}>{indication}</li>)}
            </ul>
          </ClinicalSection>

          <ClinicalSection id="rx-dose" title={ui.doseTitle} eyebrow={ui.doseEyebrow}>
            <DoseAdjustmentList items={drug.usualAdultDose} references={drug.references} />
          </ClinicalSection>

          {drug.prescriptionExamples.length > 0 && <ClinicalSection title={ui.prescribeTitle} eyebrow={ui.prescribeEyebrow}>
            <div className="prescription-list">
              {drug.prescriptionExamples.map((example) => (
                <article key={example.title}>
                  <div>
                    <strong>{example.title}</strong>
                    <ValidationBadge status={example.validationStatus} />
                  </div>
                  <code>{example.prescription}</code>
                  {example.context && <p>{example.context}</p>}
                  {example.notes && <ul>{example.notes.map((note) => <li key={note}>{note}</li>)}</ul>}
                  <SourceLinks sourceIds={example.sourceIds} references={drug.references} />
                </article>
              ))}
            </div>
          </ClinicalSection>}

          {drug.loadingDose && (
            <ClinicalSection title={ui.loadingDoseTitle} eyebrow={ui.loadingDoseEyebrow}>
              <DoseAdjustmentList items={[drug.loadingDose]} references={drug.references} />
            </ClinicalSection>
          )}

          <ClinicalSection id="rx-renal" title={ui.renalTitle} eyebrow={ui.renalEyebrow} tone="renal">
            <p className="section-summary">{drug.renalAdjustment.summary}</p>
            <DoseAdjustmentList items={drug.renalAdjustment.byKidneyFunction} references={drug.references} />
            {drug.renalAdjustment.intermittentHemodialysis && (
              <><h3>{ui.intermittentHd}</h3><DoseAdjustmentList items={[drug.renalAdjustment.intermittentHemodialysis]} references={drug.references} /></>
            )}
            {drug.renalAdjustment.continuousKidneyReplacement && (
              <><h3>{ui.continuousKrt}</h3><DoseAdjustmentList items={[drug.renalAdjustment.continuousKidneyReplacement]} references={drug.references} /></>
            )}
          </ClinicalSection>

          <ClinicalSection id="rx-hepatic" title={ui.hepaticTitle} eyebrow={ui.hepaticEyebrow} tone="hepatic">
            <p className="section-summary">{drug.hepaticAdjustment.summary}</p>
            <DoseAdjustmentList items={drug.hepaticAdjustment.bySeverity} references={drug.references} />
          </ClinicalSection>

          <ClinicalSection title={ui.monitoringTitle} eyebrow={ui.monitoringEyebrow}>
            <ul className="plain-list">
              {drug.therapeuticDrugMonitoring.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </ClinicalSection>

          <ClinicalSection id="rx-safety" title={ui.safetyTitle} eyebrow={ui.safetyEyebrow} tone="warning">
            <div className="two-column-list">
              <div><h3>{ui.contraindications}</h3><ul>{drug.contraindications.map((item) => <li key={item}>{item}</li>)}</ul></div>
              <div><h3>{ui.interactions}</h3><ul>{drug.interactions.map((item) => <li key={item}>{item}</li>)}</ul></div>
            </div>
          </ClinicalSection>

          <ClinicalSection title={ui.practicalTitle} eyebrow={ui.practicalEyebrow}>
            <ul className="plain-list">
              {drug.practicalNotes.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </ClinicalSection>

          <ClinicalSection id="rx-refs" title={ui.bibliographyTitle} eyebrow={ui.bibliographyEyebrow}>
            {drug.references.length > 0 ? (
              <ol className="reference-list">
                {drug.references.map((reference) => (
                  <li key={reference.id}>
                    <strong>{reference.title}</strong>
                    {reference.source && <span>{reference.source}</span>}
                    {reference.url && <a href={reference.url} target="_blank" rel="noreferrer">{ui.openSource} <Icon name="external" size={14} /></a>}
                  </li>
                ))}
              </ol>
            ) : (
              <div className="empty-reference">
                <Icon name="book" />
                <div><strong>{ui.noSource}</strong><p>{ui.noSourceText}</p></div>
              </div>
            )}
          </ClinicalSection>
        </div>}
      </div>
    </main>
  )
}
