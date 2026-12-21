import { PageHeader } from '@/components/ui'
import SpecialtiesPanel from '../components/SpecialtiesPanel'

export default function AdminSpecialtiesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Admin"
        title="Specialties"
        description="Specialties appear in search filters and on the landing page."
      />
      <SpecialtiesPanel showDescription className="max-w-3xl animate-rise" />
    </>
  )
}
