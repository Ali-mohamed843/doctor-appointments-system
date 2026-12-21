import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useSearchParams } from 'react-router'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { useGetSpecialtiesQuery } from '@/features/specialties/specialtiesApi'
import { greeting } from '@/lib/dates'
import { useDebouncedValue } from '@/lib/hooks'
import { Button, EmptyState, LoadError, PageHeader, PageLoader, SearchIcon, Segmented } from '@/components/ui'
import { useGetDoctorsQuery } from '../doctorsApi'
import DoctorCard from '../components/DoctorCard'

export default function DoctorsPage() {
  const user = useSelector(selectCurrentUser)
  const [searchParams, setSearchParams] = useSearchParams()
  const specialty = searchParams.get('specialty') ?? ''
  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const debouncedQuery = useDebouncedValue(query.trim())

  const { data: specialties = [] } = useGetSpecialtiesQuery()
  const {
    data: doctors = [],
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetDoctorsQuery({
    specialty,
    q: debouncedQuery,
  })

  useEffect(() => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (debouncedQuery) next.set('q', debouncedQuery)
        else next.delete('q')
        return next
      },
      { replace: true },
    )
  }, [debouncedQuery, setSearchParams])

  const pickSpecialty = (value) =>
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value) next.set('specialty', value)
        else next.delete('specialty')
        return next
      },
      { replace: true },
    )

  const clearFilters = () => {
    setQuery('')
    setSearchParams({}, { replace: true })
  }

  return (
    <>
      <PageHeader
        eyebrow={`${greeting()}, ${user.firstName}`}
        title="Find the right doctor"
        actions={
          <label className="flex min-h-12.5 w-full items-center gap-2.5 rounded-field border border-slate-200 bg-white px-4 focus-within:border-brand-700 sm:w-95">
            <SearchIcon size={18} strokeWidth={2.2} className="text-slate-500" />
            <span className="sr-only">Search by doctor name</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by doctor name"
              className="min-w-0 flex-1 bg-transparent text-[0.9375rem] outline-none"
            />
          </label>
        }
      />

      <Segmented
        variant="pills"
        label="Filter by specialty"
        value={specialty}
        onChange={pickSpecialty}
        options={[
          { value: '', label: 'All' },
          ...specialties.map((item) => ({ value: item.id, label: item.name })),
        ]}
      />

      {isLoading ? (
        <PageLoader label="Finding doctors" />
      ) : error ? (
        <LoadError error={error} onRetry={refetch} />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
            <span aria-live="polite">
              <strong className="text-ink">{doctors.length}</strong>{' '}
              {doctors.length === 1 ? 'doctor' : 'doctors'} available
              {isFetching && ' · updating…'}
            </span>
            <span>
              Sorted by <strong className="text-ink">Next available</strong>
            </span>
          </div>
          {doctors.length ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(18.75rem,1fr))] gap-4.5">
              {doctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No doctors match that search"
              description="Try another name or specialty."
              action={
                <Button variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          )}
        </>
      )}
    </>
  )
}
