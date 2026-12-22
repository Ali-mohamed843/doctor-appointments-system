import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/ui'
import SpecialtiesPanel from '../components/SpecialtiesPanel'

export default function AdminSpecialtiesPage() {
  const { t } = useTranslation()

  return (
    <>
      <PageHeader
        eyebrow={t('admin.eyebrow')}
        title={t('admin.specialties.title')}
        description={t('admin.specialties.description')}
      />
      <SpecialtiesPanel showDescription className="max-w-3xl animate-rise" />
    </>
  )
}
