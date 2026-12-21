import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useGetSpecialtiesQuery } from '@/features/specialties/specialtiesApi'
import { daysBetween, today } from '@/lib/dates'
import { useDebouncedValue } from '@/lib/hooks'
import { cn } from '@/lib/cn'
import { Button, EmptyState, LoadError, PageLoader, SearchIcon, Segmented } from '@/components/ui'
import { useGetDoctorsQuery } from '../doctorsApi'
import { formatFee } from '../format'
import DoctorCard from '../components/DoctorCard'

const SORTS = {
  soonest: { label: 'Soonest available', compare: null },
  rating: { label: 'Highest rated', compare: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) },
  fee: { label: 'Lowest fee', compare: (a, b) => a.fee - b.fee },
}

const LEGEND = 'mb-3 eyebrow'
const CHECK = 'flex items-center gap-2.5 text-[0.9375rem]'

function freeWithin(doctor, days) {
  return Boolean(doctor.nextAvailable) && daysBetween(today(), doctor.nextAvailable.date) < days
}

export default function DoctorsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const specialty = searchParams.get('specialty') ?? ''
  const [query, setQuery] = useState(searchParams.get('q') ?? '')
  const debouncedQuery = useDebouncedValue(query.trim())
  const [sort, setSort] = useState('soonest')
  const [freeToday, setFreeToday] = useState(false)
  const [freeThisWeek, setFreeThisWeek] = useState(false)
  const [maxFee, setMaxFee] = useState(null)
  const [topRatedOnly, setTopRatedOnly] = useState(false)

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

  const feeCap = useMemo(() => Math.max(0, ...doctors.map((doctor) => doctor.fee)), [doctors])
  const feeFloor = useMemo(
    () => (doctors.length ? Math.min(...doctors.map((doctor) => doctor.fee)) : 0),
    [doctors],
  )
  const feeLimit = maxFee === null ? feeCap : Math.min(maxFee, feeCap)

  const shown = useMemo(() => {
    const filtered = doctors.filter(
      (doctor) =>
        (!freeToday || freeWithin(doctor, 1)) &&
        (!freeThisWeek || freeWithin(doctor, 7)) &&
        doctor.fee <= feeLimit &&
        (!topRatedOnly || (doctor.rating ?? 0) >= 4.5),
    )
    const { compare } = SORTS[sort]
    return compare ? [...filtered].sort(compare) : filtered
  }, [doctors, freeToday, freeThisWeek, feeLimit, topRatedOnly, sort])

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
    setFreeToday(false)
    setFreeThisWeek(false)
    setMaxFee(null)
    setTopRatedOnly(false)
    setSearchParams({}, { replace: true })
  }

  return (
    <>
      <section className="mx-auto flex max-w-[77.5rem] flex-col gap-6 px-6 pt-14 pb-6">
        <h1 className="animate-rise font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-none font-extrabold tracking-[-0.045em]">
          Find your doctor<span className="text-ember">.</span>
        </h1>
        <div className="flex animate-rise flex-wrap items-center gap-3">
          <label className="flex min-h-14 flex-[1_1_20rem] items-center gap-3 rounded-[18px] border border-line bg-paper px-5 focus-within:border-ink">
            <SearchIcon size={20} strokeWidth={2.2} />
            <span className="sr-only">Search by doctor name</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by doctor name"
              className="min-w-0 flex-1 bg-transparent text-base font-medium outline-none placeholder:text-faint"
            />
          </label>
          <label className="flex min-h-14 items-center gap-2 rounded-[18px] border border-line bg-paper px-4.5 text-sm font-semibold">
            Sort
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="bg-transparent text-[0.9375rem] font-semibold outline-none"
            >
              {Object.entries(SORTS).map(([value, { label }]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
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
      </section>

      <section className="mx-auto flex max-w-[77.5rem] flex-wrap items-start gap-8 px-6 pt-2 pb-24">
        <aside
          aria-label="Filters"
          className="flex max-w-full flex-[1_1_15rem] flex-col gap-7 rounded-[28px] border border-line bg-paper p-6"
        >
          <fieldset className="flex flex-col gap-3">
            <legend className={LEGEND}>Availability</legend>
            <label className={CHECK}>
              <input
                type="checkbox"
                checked={freeToday}
                onChange={(event) => setFreeToday(event.target.checked)}
                className="size-5"
              />
              Free today
            </label>
            <label className={CHECK}>
              <input
                type="checkbox"
                checked={freeThisWeek}
                onChange={(event) => setFreeThisWeek(event.target.checked)}
                className="size-5"
              />
              Free this week
            </label>
          </fieldset>
          {feeCap > feeFloor && (
            <label className="flex flex-col gap-2.5">
              <span className="eyebrow">Max fee · {formatFee(feeLimit)}</span>
              <input
                type="range"
                min={feeFloor}
                max={feeCap}
                step={10}
                value={feeLimit}
                onChange={(event) => setMaxFee(Number(event.target.value))}
              />
            </label>
          )}
          <fieldset>
            <legend className={LEGEND}>Rating</legend>
            <div className="flex gap-2">
              {[
                [false, 'Any'],
                [true, '4.5+'],
              ].map(([value, label]) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={topRatedOnly === value}
                  onClick={() => setTopRatedOnly(value)}
                  className={cn(
                    'min-h-11 flex-1 rounded-control text-sm font-semibold transition-colors',
                    topRatedOnly === value ? 'bg-ink text-bone' : 'border border-line hover:border-ink',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
        </aside>

        <div className="flex min-w-0 flex-[999_1_35rem] flex-col gap-4">
          {isLoading ? (
            <PageLoader label="Finding doctors" />
          ) : error ? (
            <LoadError error={error} onRetry={refetch} />
          ) : (
            <>
              <p aria-live="polite" className="text-[0.9375rem] text-stone">
                <b className="text-ink">
                  {shown.length} {shown.length === 1 ? 'doctor' : 'doctors'}
                </b>{' '}
                · sorted by {SORTS[sort].label.toLowerCase()}
                {isFetching && ' · updating…'}
              </p>
              {shown.length ? (
                shown.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} />)
              ) : (
                <EmptyState
                  title="No doctors match that search"
                  description="Try another name, specialty or filter."
                  action={
                    <Button variant="secondary" size="lg" onClick={clearFilters}>
                      Clear filters
                    </Button>
                  }
                />
              )}
            </>
          )}
        </div>
      </section>
    </>
  )
}
