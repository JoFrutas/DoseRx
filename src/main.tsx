import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { I18nProvider } from './i18n/I18nContext'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </StrictMode>,
)

// Hub entry points carry only an allowlisted language and optional destination.
const hubLanguage = new URLSearchParams(location.search).get('lang')
if (hubLanguage && ['pt','en','es'].includes(hubLanguage)) {
  const link = document.createElement('a')
  link.id = 'icu-hub-link'
  link.href = 'https://icutoolshub.vercel.app/?lang=' + hubLanguage
  link.rel = 'noreferrer'
  link.target = '_blank'
  link.textContent = '← ICU Tools Hub'
  link.style.cssText = 'display:block;padding:12px 18px;font:600 14px/20px system-ui;background:#ecf5f6;color:#124c60;text-align:left'
  document.body.prepend(link)
}
