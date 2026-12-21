import { useState } from 'react'
import { errorMessage } from '@/lib/api'
import { SLOT_LENGTHS, WEEK_ORDER, findRangeProblem, toMinutes, weekSummary } from '@/lib/schedule'
import { useToast } from '@/lib/toast'
import { Button, CheckIcon, LoadError, PageHeader, PageLoader, Panel, Segmented } from '@/components/ui'
import { useGetAvailabilityQuery, useSaveAvailabilityMutation } from '../availabilityApi'
import DayRow from '../components/DayRow'
import TimeOffCard from '../components/TimeOffCard'

function timelineScale(weekly) {
  const ranges = weekly.filter((day) => day.enabled).flatMap((day) => day.ranges)
  const earliest = Math.min(8 * 60, ...ranges.map((range) => toMinutes(range.start)))
  const latest = Math.max(20 * 60, ...ranges.map((range) => toMinutes(range.end)))
  const from = Math.floor(earliest / 240) * 240
  const to = Math.min(24 * 60, Math.ceil(latest / 240) * 240)
  return { from, to }
}

function hourLabels({ from, to }) {
  const step = (to - from) / 3
  return [0, 1, 2, 3].map((index) => {
    const minutes = from + step * index
    return `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:00`
  })
}

function AvailabilityEditor({ saved }) {
  const notify = useToast()
  const [draft, setDraft] = useState(saved)
  const [save, { isLoading }] = useSaveAvailabilityMutation()

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved)
  const invalid = draft.weekly.some(
    (day) => day.enabled && (!day.ranges.length || findRangeProblem(day.ranges)),
  )
  const summary = weekSummary(draft.weekly, draft.slotMinutes)
  const scale = timelineScale(draft.weekly)
  const hours = Math.round(summary.minutes / 6) / 10

  const updateDay = (next) =>
    setDraft((current) => ({
      ...current,
      weekly: current.weekly.map((day) => (day.day === next.day ? next : day)),
    }))

  const submit = async () => {
    const result = await save(draft)
    if (result.error) {
      notify(errorMessage(result.error), 'error')
      return
    }
    notify('Availability saved. Patients see the new hours right away.')
  }

  return (
    <>
      <PageHeader
        eyebrow="Patients only see times inside these hours"
        title="Availability"
        actions={
          <Button
            variant="accent"
            size="lg"
            className="rounded-control"
            onClick={submit}
            loading={isLoading}
            disabled={!dirty || invalid}
          >
            {dirty ? (
              'Save changes'
            ) : (
              <>
                <CheckIcon size={18} strokeWidth={2.6} />
                Saved
              </>
            )}
          </Button>
        }
      />

      <div className="flex flex-wrap items-start gap-6">
        <Panel aria-labelledby="week-title" className="flex min-w-0 flex-[999_1_32.5rem] flex-col gap-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="week-title" className="text-xl font-bold">
              Weekly hours
            </h2>
            <Segmented
              variant="compact"
              label="Visit length"
              value={draft.slotMinutes}
              onChange={(minutes) => setDraft((current) => ({ ...current, slotMinutes: minutes }))}
              options={SLOT_LENGTHS.map((minutes) => ({ value: minutes, label: `${minutes} min` }))}
            />
          </div>
          <div className="flex pl-[10.5rem] text-xs text-muted sm:pr-20" aria-hidden="true">
            <div className="flex flex-1 justify-between">
              {hourLabels(scale).map((label) => (
                <span key={label}>{label}</span>
              ))}
            </div>
          </div>
          <div className="flex flex-col">
            {WEEK_ORDER.map((index) => {
              const day = draft.weekly.find((entry) => entry.day === index)
              return (
                <DayRow
                  key={index}
                  day={day}
                  slotMinutes={draft.slotMinutes}
                  scale={scale}
                  onChange={updateDay}
                />
              )
            })}
          </div>
          <p className="text-sm text-stone">
            <strong className="text-ink">{hours} open hours</strong> a week across {summary.days}{' '}
            {summary.days === 1 ? 'day' : 'days'} → <strong className="text-ink">{summary.slots}</strong>{' '}
            bookable {draft.slotMinutes}-minute slots.
          </p>
        </Panel>

        <div className="flex min-w-0 flex-[1_1_18.75rem] flex-col">
          <TimeOffCard
            periods={draft.timeOff}
            onChange={(timeOff) => setDraft((current) => ({ ...current, timeOff }))}
          />
        </div>
      </div>
    </>
  )
}

export default function AvailabilityPage() {
  const { data, isLoading, error, refetch, fulfilledTimeStamp } = useGetAvailabilityQuery()

  if (isLoading) return <PageLoader label="Loading your schedule" />
  if (error) return <LoadError error={error} onRetry={refetch} />
  return <AvailabilityEditor key={fulfilledTimeStamp} saved={data} />
}
