import { CategoryCard } from '../components/CategoryCard'
import { DrugCard } from '../components/DrugCard'
import { ReadingList, useReading } from '../components/Reading'
import { SafetyBanner } from '../components/SafetyBanner'
import { SearchBar } from '../components/SearchBar'
import {
  catalogDrugCount,
  catalogOnlyDrugCount,
  multiSourceValidatedDrugCount,
  sourceLinkedDrugCount,
  sourceVerifiedDrugCount,
} from '../data/drugs'
import { useI18n } from '../i18n/I18nContext'
import { searchDrugs, suggestNames } from '../lib/search'
import { DoseAvailabilityFilter } from '../components/DoseAvailabilityFilter'
import { filterByDoseAvailability, type DoseAvailability } from '../lib/doseAvailability'

interface HomePageProps {
  query: string
  setQuery: (query: string) => void
  availability: DoseAvailability
  setAvailability: (availability: DoseAvailability) => void
}

export function HomePage({ query, setQuery, availability, setAvailability }: HomePageProps) {
  const { categories: drugCategories, drugs, ui, language } = useI18n()
  const matches = query.trim() ? searchDrugs(drugs, query, drugCategories) : drugs
  const { accepts, filter, setFilter } = useReading()
  const scope = matches.filter(d=>accepts(d))
  const results = filterByDoseAvailability(scope, availability)
  const suggestions = matches.length ? [] : suggestNames(filterByDoseAvailability(drugs.filter(d=>accepts(d)),availability), query)
  const isSearching = query.trim().length > 0 || availability !== 'all' || filter !== 'all'

  return (
    <main>
      <section className="hero">
        <div className="hero__glow hero__glow--one" />
        <div className="hero__glow hero__glow--two" />
        <div className="content-width hero__content">
          <div className="hero__brand">
            <div>
              <span className="eyebrow eyebrow--light">{ui.heroEyebrow}</span>
              <h1>{ui.heroTitleFirst} <em>{ui.heroTitleSecond}</em></h1>
            </div>
          </div>
          <SearchBar query={query} onQueryChange={setQuery} />
          <div className="quick-search">
            {['ceftolozano-tazobactam','norepinephrine','potassium-chloride','vancomicina'].map(id=>{
              const d=drugs.find(d=>d.id===id)
              return d && <a key={id} href={'#/drug/'+id}>{id==='potassium-chloride'?'KCl':d.name}</a>
            })}
          </div>
        </div>
      </section>

      <div className="content-width home-content">
        <ReadingList matches={matches} visible={results} />
        <DoseAvailabilityFilter drugs={scope} value={availability} onChange={setAvailability} />
        <SafetyBanner
          compact
          sourceLinkedCount={sourceLinkedDrugCount}
          catalogOnlyCount={catalogOnlyDrugCount}
        />

        {isSearching ? (
          <section className="search-results" aria-live="polite">
            <div className="section-heading">
              <div>
                <span className="eyebrow">{ui.results}</span>
                <h2>{results.length} {results.length === 1 ? ui.drugFound : ui.drugsFound}</h2>
              </div>
              <button className="text-button" type="button" onClick={() => { setQuery(''); setAvailability('all'); setFilter('all') }}>{ui.viewCategories}</button>
            </div>
            {results.length > 0 ? (
              <div className="drug-list">
                {results.map((drug) => <DrugCard key={drug.id} drug={drug} />)}
              </div>
            ) : (
              <div className="empty-state">
                <strong>{ui.noResults} {query && '“'+query+'”'}</strong>
                <p>{ui.noResultsHint}</p>
                {suggestions.length>0 && <>
                  <strong>{{pt:'Nomes semelhantes',en:'Similar names',es:'Nombres similares'}[language??'pt']}</strong>
                  <div className="rx-actions">{suggestions.map(d=><button key={d.id} type="button" onClick={()=>setQuery(d.name)}>{d.name}</button>)}</div>
                </>}
              </div>
            )}
          </section>
        ) : (
          <section className="categories-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">{ui.catalogEyebrow}</span>
                <h2>{ui.exploreByCategory}</h2>
                <p>
                  {multiSourceValidatedDrugCount} {ui.consensusCount};{' '}
                  {sourceVerifiedDrugCount - multiSourceValidatedDrugCount} {ui.verifiedCount};{' '}
                  {sourceLinkedDrugCount} {ui.linkedCount}; {catalogOnlyDrugCount} {ui.catalogOnlyCount}.
                </p>
              </div>
              <span className="record-count">{catalogDrugCount} {ui.records}</span>
            </div>
            <div className="category-grid">
              {drugCategories.map((category) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  drugCount={drugs.filter((drug) => drug.categoryIds.includes(category.id)).length}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
