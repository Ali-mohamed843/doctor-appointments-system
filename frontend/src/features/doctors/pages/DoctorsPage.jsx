import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useGetSpecialtiesQuery } from '@/features/specialties/specialtiesApi'
import { useDebouncedValue } from '@/lib/hooks'
import { cn } from '@/lib/cn'
import { Button, EmptyState, LoadError, PageLoader, Pagination, SearchIcon, Segmented } from '@/components/ui'
import { useGetDoctorsQuery } from '../doctorsApi'
import { formatFee } from '../format'
import DoctorCard from '../components/DoctorCard'

const SORTS = {
  soonest: { label: 'Soonest available', params: {} },
  rating: { label: 'Highest rated', params: { sort: 'rating' } },
  fee: { label: 'Lowest fee', params: { sort: 'fee' } },
}

const TOP_RATING = 4.5

const LEGEND = 'mb-3 eyebrow'
const CHECK = 'flex items-center gap-2.5 text-[0.9375rem]'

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
  const [paging, setPaging] = useState({ key: '', page: 1 })
  const results = useRef(null)
  const debouncedMaxFee = useDebouncedValue(maxFee)
  const freeWithin = freeToday ? 1 : freeThisWeek ? 7 : null
  const filters = {
    ...SORTS[sort].params,
    ...(specialty && { specialty }),
    ...(debouncedQuery && { q: debouncedQuery }),
    ...(freeWithin && { freeWithin }),
    ...(debouncedMaxFee !== null && { maxFee: debouncedMaxFee }),
    ...(topRatedOnly && { minRating: TOP_RATING }),
  }
  const listKey = JSON.stringify(filters)
  const page = paging.key === listKey ? paging.page : 1
  if (paging.key !== listKey) setPaging({ key: listKey, page: 1 })

  const { data: specialties = [] } = useGetSpecialtiesQuery()
  const { data, isLoading, isFetching, error, refetch } = useGetDoctorsQuery({ ...filters, page })
  const doctors = data?.items ?? []
  const total = data?.total ?? 0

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

  const { min: feeFloor, max: feeCap } = data?.fees ?? { min: 0, max: 0 }
  const feeLimit = maxFee === null ? feeCap : Math.min(maxFee, feeCap)

  const goToPage = (next) => {
    setPaging({ key: listKey, page: next })
    results.current?.scrollIntoView({ block: 'start' })
  }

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

        <div ref={results} className="flex min-w-0 flex-[999_1_35rem] scroll-mt-24 flex-col gap-4">
          {isLoading ? (
            <PageLoader label="Finding doctors" />
          ) : error ? (
            <LoadError error={error} onRetry={refetch} />
          ) : (
            <>
              <p aria-live="polite" className="text-[0.9375rem] text-stone">
                <b className="text-ink">
                  {total} {total === 1 ? 'doctor' : 'doctors'}
                </b>{' '}
                · sorted by {SORTS[sort].label.toLowerCase()}
                {isFetching && ' · updating…'}
              </p>
              {doctors.length ? (
                <>
                  {doctors.map((doctor) => (
                    <DoctorCard key={doctor.id} doctor={doctor} />
                  ))}
                  <div className="flex justify-end">
                    <Pagination
                      label="Doctors pages"
                      page={Math.min(page, data.pageCount)}
                      pageCount={data.pageCount}
                      onChange={goToPage}
                    />
                  </div>
                </>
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
