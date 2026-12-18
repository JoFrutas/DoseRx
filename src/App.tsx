import { useEffect, useState } from 'react'
import { ReadingProvider } from './components/Reading'
import { AppHeader } from './components/AppHeader'
import { LanguageScreen } from './components/LanguageScreen'
import { useI18n } from './i18n/I18nContext'
import { parseRoute, useHashLocation } from './lib/routes'
import type { DoseAvailability } from './lib/doseAvailability'
import { CategoryPage } from './pages/CategoryPage'
import { DrugDetailPage } from './pages/DrugDetailPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'

export function App() {
  const { language, loading, languageError, setLanguage, ui } = useI18n()
  const hash = useHashLocation()
  const route = parseRoute(hash)
  // Keep list context alive while a monograph is open, including browser Back.
  const [searchQuery, setSearchQuery] = useState('')
  const [homeAvailability, setHomeAvailability] = useState<DoseAvailability>('all')
  const [categoryAvailability, setCategoryAvailability] = useState<Record<string, DoseAvailability>>({})

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [hash])

  if (!language) return <>{languageError&&<p className="calculator-warning" role="alert">Falha ao carregar o idioma. Volte a tentar. / Language unavailable. Try again. / Idioma no disponible. Reinténtelo.</p>}<LanguageScreen onSelect={setLanguage} /></>
  if (loading) {
    return <main className="language-loading" aria-live="polite"><LogoLoading />{ui.loadingLanguage}</main>
  }

  let page
  switch (route.name) {
    case 'home':
      page = <HomePage query={searchQuery} setQuery={setSearchQuery} availability={homeAvailability} setAvailability={setHomeAvailability} />
      break
    case 'category':
      page = <CategoryPage categoryId={route.categoryId} availability={categoryAvailability[route.categoryId] ?? 'all'} setAvailability={(value) => {
        setCategoryAvailability(previous => ({ ...previous, [route.categoryId]: value }))
      }} />
      break
    case 'drug':
      page = <DrugDetailPage key={route.drugId} drugId={route.drugId} />
      break
    case 'not-found':
      page = <NotFoundPage />
      break
  }

  return (
    <ReadingProvider><div className="app-shell">
      <AppHeader />
      {page}
      <footer className="app-footer">
        <div className="content-width">
          <strong>DoseRx</strong>
          <span>{ui.footerSafety}</span>
          <span>v0.6 · 18/12/2026</span>
        </div>
        {language !== 'pt' && <div className="content-width app-footer__translation">{ui.clinicalTranslationNotice}</div>}
      </footer>
    </div></ReadingProvider>
  )
}

function LogoLoading() {
  return <span className="language-loading__mark">Rx</span>
}
