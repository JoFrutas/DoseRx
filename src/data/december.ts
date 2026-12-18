import type { Drug } from '../types/drug'
import { catalogSeeds } from './catalog.generated.ts'
import entries from './december.json' with { type: 'json' }

export const reviewNotice = [
  'Síntese para a indicação e apresentação especificadas. Confirmar o RCM local antes de utilizar. A revisão clínica independente está pendente. As precauções listadas são uma seleção.',
  'Summary for the specified indication and formulation. Check the local SmPC before use. Independent clinical review is pending. Only selected precautions are shown.',
  'Resumen para la indicación y la presentación especificadas. Consultar la ficha técnica local antes del uso. Revisión clínica independiente pendiente. Solo se muestran precauciones seleccionadas.',
]

// The catalogue can list uses outside the evidence for the selected presentation.
export const scopedClasses: Record<string,string[]> = {
  'azul-de-metileno':['Antídoto · metemoglobinemia','Antidote · methaemoglobinaemia','Antídoto · metahemoglobinemia'],
  'tecovirimat':['Ortopoxvírus · exclui mpox','Orthopoxviruses · excludes mpox','Ortopoxvirus · excluye mpox'],
  'acido-ascorbico':['Vitamina C · escorbuto','Vitamin C · scurvy','Vitamina C · escorbuto'],
  colestiramina:['Prurido por obstrução biliar parcial','Pruritus with partial biliary obstruction','Prurito por obstrucción biliar parcial'],
  bivalirudina:['Anticoagulação na ICP','Anticoagulation during PCI','Anticoagulación en la ICP'],
  terbutalina:['Tocólise de curta duração','Short-term tocolysis','Tocólisis de corta duración'],
  piridoxina:['Neurite por isoniazida','Isoniazid-induced neuritis','Neuritis por isoniazida'],
  propranolol:['Tirotoxicose estável no adulto','Stable adult thyrotoxicosis','Tirotoxicosis estable en adultos'],
  ivermectina:['Estrongiloidíase intestinal','Intestinal strongyloidiasis','Estrongiloidiasis intestinal'],
}
const scopedCategories:Record<string,string[]> = {
  'azul-de-metileno':['antidotes-toxicology'],
  'acido-ascorbico':['nutrition-micronutrients'], piridoxina:['nutrition-micronutrients'],
  colestiramina:['gastrointestinal'], bivalirudina:['antithrombotics'], terbutalina:['critical-obstetrics'],
}
const supportingSources:Record<string,[string,string]> = {
  'cipro-heptadina':['ANSM · Periactine','https://base-donnees-publique.medicaments.gouv.fr/medicament/67231270/extrait'],
  'l-carnitina':['DailyMed · Carnitor Injection','https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=cf801cc4-775e-433d-9d32-e5d9a98981d3'],
  'concentrado-eritrocitario':['Lifeblood · Administration','https://www.lifeblood.com.au/health-professionals/clinical-practice/transfusion-process/administration-blood-components'],
  'ritonavir':['EMA · Prezista','https://www.ema.europa.eu/en/documents/product-information/prezista-epar-product-information_en.pdf#page=3'],
  'etanol-intravenoso':['OPAS · Metanol (PT)','https://www.paho.org/sites/default/files/2025-10/2025-out-07-phe-alerta-intoxicacao-metanol-pt-final.pdf#page=4'],
  'vitamina-e':['MHRA · Vitamin E Suspension 100 mg/mL','https://mhraproductsprod.blob.core.windows.net/docs-20200224/e7a6f2d8945895ce5b796e3094d8df37d4cf7561#page=1'],
  'solucao-de-lugol':['JCEM · PMID 41655224','https://pubmed.ncbi.nlm.nih.gov/41655224/'],
  'eflornitina':['WHO · HAT 2024','https://www.who.int/publications/i/item/9789240096035'],
  'nifurtimox':['WHO · HAT 2024','https://www.who.int/publications/i/item/9789240096035'],
  'suramina':['WHO · HAT 2024','https://www.who.int/publications/i/item/9789240096035'],
  'quinina':['WHO · Malaria','https://iris.who.int/bitstream/handle/10665/382254/B09514-eng.pdf#page=22'],
  'tecovirimat':['EMA · Tecovirimat SIGA','https://www.ema.europa.eu/en/medicines/human/EPAR/tecovirimat-siga'],
  'sulbactam-durlobactam':['IDSA · CRAB','https://www.idsociety.org/practice-guideline/amr-guidance/'],
  'azul-de-metileno':['Proveblue · SmPC §§ 4.1–4.5','https://www.medicines.org.uk/emc/product/6898/smpc'],
  'levotiroxina-intravenosa':['ATA 2014 · 21a–d','https://pmc.ncbi.nlm.nih.gov/articles/PMC4267409/'],
  fludrocortisona:['Endocrine Society · 3.7–3.9','https://www.endocrine.org/clinical-practice-guidelines/primary-adrenal-insufficiency'],
  cianocobalamina:['NHS · Cyanocobalamin','https://www.nhs.uk/medicines/cyanocobalamin/how-and-when-to-take-cyanocobalamin/'],
  'glicose-20':['JBDS 01 · §C','https://www.diabetes.org.uk/sites/default/files/2023-03/JBDS%2001%20Hypo%20Guideline%20with%20qr%20code.pdf#page=15'],
}
const reviewedAt = '2026-12-18'
const status = 'source-linked' as const

export const decemberDrugs: Drug[] = entries.map((r): Drug => {
  const seed = catalogSeeds.find(s => s.id === r.id)
  if (!seed) throw new Error('Unknown medicine ' + r.id)
  const ref = 'review-' + r.id
  const supplement = supportingSources[r.id]
  const sources = [{id: ref, title: r.title, source: r.source, url: r.url, accessedAt: reviewedAt}]
  if (supplement) sources.push({
    id: ref+'-supplement', title:supplement[0],source:supplement[0],url:supplement[1],accessedAt:reviewedAt,
  })
  const scopedClass=scopedClasses[r.id]?.[0]
  const categories=scopedCategories[r.id] ?? seed.categoryIds
  return {
    ...seed,
    drugClass: scopedClass ?? seed.drugClass,
    subcategories: scopedClass ? [scopedClass] : seed.subcategories,
    categoryIds: r.id === 'ciclossilicato-de-zirconio-sodico'
      ? Array.from(new Set([...seed.categoryIds,'renal-dialysis'])) : categories,
    indications: [r.indication[0]], routes: r.route.split(' / '),
    usualAdultDose: [{
      context: r.indication[0], recommendation: r.dose[0],
      sourceIds: sources.map(s=>s.id), validationStatus: status,
    }],
    prescriptionExamples: [],
    renalAdjustment: {
      summary: r.renal[0], byKidneyFunction: [], monitoring: [], validationStatus: status,
    },
    hepaticAdjustment: {
      summary: r.hepatic[0], bySeverity: [], monitoring: [], validationStatus: status,
    },
    therapeuticDrugMonitoring: [r.monitoring[0]], contraindications: [r.contraindication[0]],
    interactions: [r.interaction[0]], practicalNotes: [r.note[0]],
    references: sources,
    lastReviewedAt: reviewedAt, validationStatus: status, confidence: 'low',
    reviewNotes: [reviewNotice[0]],
  }
})
