import names from '../data/internationalNames.json' with { type: 'json' }
import type { Drug, DrugCategory } from '../types/drug'
import { getDoseCompanion, hasDocumentedDose } from './doseAvailability.ts'

const namesById: Record<string,string[]> = names
const searchableNames = (drug:Drug) => [...drug.aliases, ...(namesById[drug.id] ?? [])]

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-PT')
    .replace(/[+\/–-]/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim()
}

export function getDrugSearchText(drug: Drug, categories: DrugCategory[]): string {
  const categoryText = categories
    .filter((category) => drug.categoryIds.includes(category.id))
    .flatMap((category) => [category.name, category.shortName, ...category.searchTerms])

  return normalizeSearchText(
    [
      drug.name,
      drug.drugClass,
      drug.priority,
      ...searchableNames(drug),
      ...drug.subcategories,
      ...drug.indications,
      ...categoryText,
    ].join(' '),
  )
}

export function searchDrugs(
  source: Drug[],
  query: string,
  categories: DrugCategory[],
): Drug[] {
  const normalizedQuery = normalizeSearchText(query).replace(/\b(?:ceftalozan|ceftolazan)(?=[oe]\b)/gu,'ceftolozan')
  if (!normalizedQuery) return []

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean)
  const exactCatalogMatch = source.find((drug) => drug.validationStatus === 'catalog-only'
    && [drug.name, ...searchableNames(drug)].some((name) => normalizeSearchText(name) === normalizedQuery))
  const preferredCompanion = exactCatalogMatch && getDoseCompanion(exactCatalogMatch.id, source)

  return source
    .map((drug, sourceIndex) => {
      const normalizedName = normalizeSearchText(drug.name)
      const normalizedAliases = searchableNames(drug).map(normalizeSearchText)
      const nameMatchesTokens = tokens.every((token) => normalizedName.includes(token))
      const aliasMatchesTokens = normalizedAliases.some((alias) => (
        tokens.every((token) => alias.includes(token))
      ))
      const searchableText = getDrugSearchText(drug, categories)
      const isCompanion = drug.id === preferredCompanion?.id
      const matches = isCompanion || tokens.every((token) => searchableText.includes(token))

      let relevance = 6
      if (normalizedName === normalizedQuery) relevance = 0
      else if (normalizedAliases.includes(normalizedQuery)) relevance = 1
      else if (normalizedName.startsWith(normalizedQuery)) relevance = 2
      else if (normalizedAliases.some((alias) => alias.startsWith(normalizedQuery))) relevance = 3
      else if (nameMatchesTokens) relevance = 4
      else if (aliasMatchesTokens) relevance = 5
      if (isCompanion) relevance = -1

      return { drug, matches, relevance, sourceIndex }
    })
    .filter((result) => result.matches)
    .sort((first, second) => (
      first.relevance - second.relevance
      || Number(hasDocumentedDose(second.drug)) - Number(hasDocumentedDose(first.drug))
      || first.sourceIndex - second.sourceIndex
    ))
    .map(({ drug }) => drug)
}

// Display spelling suggestions only. Never select a medicine, dose or formulation.
function distance(a:string,b:string) {
  let prev=Array.from({length:b.length+1},(_,i)=>i)
  for(let i=1;i<=a.length;i++) {
    const row=[i]
    for(let j=1;j<=b.length;j++)
      row[j]=Math.min(row[j-1]+1,prev[j]+1,prev[j-1]+Number(a[i-1]!==b[j-1]))
    prev=row
  }
  return prev[b.length]
}

export function suggestNames(drugs:Drug[],query:string) {
  const word=normalizeSearchText(query)
  if(!/^[a-z]{6,32}$/.test(word))return []
  const max=word.length>8 ? 2 : 1
  return drugs.map(drug=>{
    const candidates=[drug.name,...searchableNames(drug)].flatMap(n=>normalizeSearchText(n).split(' '))
      .filter(n=>/^[a-z]+$/.test(n) && Math.abs(n.length-word.length)<=max)
    return { drug, errors:Math.min(...candidates.map(n=>distance(word,n))) }
  }).filter(x=>x.errors>0 && x.errors<=max)
    .sort((a,b)=>a.errors-b.errors)
    .slice(0,4).map(x=>x.drug)
}
