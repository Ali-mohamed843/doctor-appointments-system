import { useState } from 'react'
import { errorMessage } from '@/lib/api'
import { cn } from '@/lib/cn'
import { SLOT_LENGTHS, WEEK_ORDER, findRangeProblem, weekSummary } from '@/lib/schedule'
import { useToast } from '@/lib/toast'
import { Button, CheckIcon, LoadError, PageHeader, PageLoader, Panel } from '@/components/ui'
import { useGetAvailabilityQuery, useSaveAvailabilityMutation } from '../availabilityApi'
import DayRow from '../components/DayRow'
import TimeOffCard from '../components/TimeOffCard'

function AvailabilityEditor({ saved }) {
  const notify = useToast()
  const [draft, setDraft] = useState(saved)
  const [save, { isLoading }] = useSaveAvailabilityMutation()

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved)
  const invalid = draft.weekly.some(
    (day) => day.enabled && (!day.ranges.length || findRangeProblem(day.ranges)),
  )
  const summary = weekSummary(draft.weekly, draft.slotMinutes)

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
        title="Weekly availability"
        description="Patients can only book inside these hours. Booked slots are never offered twice."
        actions={
          <Button
            size="lg"
            className="text-[0.9375rem]"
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
        <Panel className="min-w-0 flex-[999_1_30rem] px-6 py-2">
          {WEEK_ORDER.map((index) => {
            const day = draft.weekly.find((entry) => entry.day === index)
            return <DayRow key={index} day={day} slotMinutes={draft.slotMinutes} onChange={updateDay} />
          })}
        </Panel>

        <div className="flex min-w-0 flex-[1_1_18.75rem] flex-col gap-5">
          <Panel className="flex flex-col gap-3.5 p-5.5">
            <h2 className="text-[1.0625rem] font-bold">Visit length</h2>
            <div className="grid grid-cols-4 gap-2" role="group" aria-label="Visit length">
              {SLOT_LENGTHS.map((minutes) => {
                const selected = minutes === draft.slotMinutes
                return (
                  <button
                    key={minutes}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setDraft((current) => ({ ...current, slotMinutes: minutes }))}
                    className={cn(
                      'min-h-11 rounded-control border text-sm font-bold transition-colors',
                      selected
                        ? 'border-brand-700 bg-brand-700 text-white'
                        : 'border-slate-200 bg-white text-slate-700',
                    )}
                  >
                    {minutes}m
                  </button>
                )
              })}
            </div>
          </Panel>

          <section className="flex flex-col gap-2.5 rounded-panel bg-brand-700 p-5.5 text-white">
            <span className="text-sm font-semibold text-brand-100">Bookable each week</span>
            <span className="text-[2.75rem] leading-none font-extrabold tracking-tight">
              {summary.slots} slots
            </span>
            <span className="text-sm text-brand-100">
              {Math.round(summary.minutes / 6) / 10} hours across {summary.days} days
            </span>
          </section>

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
