import { useI18n } from '../i18n/I18nContext'
import { drugHref } from '../lib/routes'
import { hasDocumentedDose } from '../lib/doseAvailability'
import type { Drug } from '../types/drug'
import { useReading } from './Reading'
import { Icon } from './Icon'
import { ValidationBadge } from './ValidationBadge'

interface DrugCardProps {
  drug: Drug
}

export function DrugCard({ drug }: DrugCardProps) {
  const { categories: localizedCategories, ui } = useI18n()
  const {accepts,labels} = useReading()
  const withDose = hasDocumentedDose(drug)
  const categories = drug.categoryIds
    .map((categoryId) => localizedCategories.find((category) => category.id === categoryId))
    .filter((category) => category !== undefined)

  return (
    <a className="drug-card" href={drugHref(drug.id)}>
      <span className="drug-card__avatar">Rx</span>
      <span className="drug-card__body">
        <span className="drug-card__heading">
          <strong>{drug.name}</strong>
          {accepts(drug,'star') && <span className="rx-tag">{labels[20]}</span>}
          {accepts(drug,'read') && <span className="rx-tag">{labels[6]}</span>}
          <ValidationBadge status={drug.validationStatus} />
        </span>
        <span className="drug-card__class">{drug.drugClass}</span>
         {drug.lastReviewedAt==='2026-12-18' && <span className="drug-scope">{drug.routes.join(' / ')} · {drug.indications.join(' · ')}</span>}
        <span className="drug-card__tags">
          <span className={`dose-availability dose-availability--${withDose ? 'available' : 'catalog'}`}>{withDose ? ui.withDoses : ui.catalogOnly}</span>
          <span className={`priority-tag priority-tag--${drug.priority.toLowerCase()}`}>{drug.priority}</span>
          {categories.slice(0, 3).map((category) => (
            <span key={category.id}>{category.shortName}</span>
          ))}
        </span>
      </span>
      <span className="drug-card__arrow"><Icon name="chevron-right" /></span>
    </a>
  )
}
