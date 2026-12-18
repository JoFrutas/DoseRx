import { useI18n } from '../i18n/I18nContext'
import { filterByDoseAvailability, hasDocumentedDose, type DoseAvailability } from '../lib/doseAvailability'
import type { Drug } from '../types/drug'

interface Props { drugs: Drug[]; value: DoseAvailability; onChange: (value: DoseAvailability) => void }

export function DoseAvailabilityFilter({ drugs, value, onChange }: Props) {
  const { ui, language } = useI18n()
  const labels = {
    pt:['Novas fichas · 18/12','P1 sem dose'],
    en:['New entries · 18 Dec','P1 without doses'],
    es:['Nuevas fichas · 18/12','P1 sin dosis'],
  }[language ?? 'pt']
  const withDose = drugs.filter(hasDocumentedDose).length
  const options: Array<{ value: DoseAvailability; label: string; count: number }> = [
    { value: 'all', label: ui.availabilityAll, count: drugs.length },
    { value: 'with-dose', label: ui.withDoses, count: withDose },
    { value: 'new', label: labels[0], count: filterByDoseAvailability(drugs,'new').length },
    { value: 'missing-p1', label: labels[1], count: filterByDoseAvailability(drugs,'missing-p1').length },
    { value: 'catalog-only', label: ui.catalogOnly, count: drugs.length - withDose },
  ]
  return <fieldset className="dose-filter">
    <legend>{ui.availabilityLabel}</legend>
    <div className="dose-filter__options">
      {options.map((option) => <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(option.value)}>
        {option.label} <span>{option.count}</span>
      </button>)}
    </div>
    <p>{ui.availabilityHint}</p>
  </fieldset>
}
