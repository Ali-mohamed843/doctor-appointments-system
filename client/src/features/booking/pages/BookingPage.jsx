import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { useGetDoctorQuery, useGetDoctorSlotsQuery } from '@/features/doctors/doctorsApi'
import {
  useBookAppointmentMutation,
  useGetAppointmentsQuery,
  useRescheduleAppointmentMutation,
} from '@/features/appointments/appointmentsApi'
import { errorMessage } from '@/lib/api'
import {
  addDays,
  daysBetween,
  formatDayMonth,
  formatMonthYear,
  parseISODate,
  toISODate,
  today,
} from '@/lib/dates'
import { doctorName } from '@/lib/people'
import { useToast } from '@/lib/toast'
import {
  Alert,
  ArrowLeftIcon,
  Button,
  CheckIcon,
  LoadError,
  PageLoader,
  TextAreaField,
} from '@/components/ui'
import DayStrip from '../components/DayStrip'
import DoctorProfileCard from '../components/DoctorProfileCard'
import SlotGrid from '../components/SlotGrid'

const POLL_MS = 15000

function BookingDone({ doctor, summary, rescheduled, onReset }) {
  return (
    <div className="flex flex-col items-center gap-5 px-3 py-9 text-center">
      <span className="flex size-23 items-center justify-center rounded-[1.875rem] bg-brand-100 text-brand-700">
        <CheckIcon size={46} strokeWidth={2.4} />
      </span>
      <h2 className="text-[1.875rem] font-extrabold tracking-tight">
        {rescheduled ? 'Appointment moved' : `Request sent to ${doctorName(doctor)}`}
      </h2>
      <p className="max-w-[27.5rem] leading-relaxed text-slate-600">
        {summary}. Your slot is reserved and a confirmation email is on its way.
      </p>
      <span className="rounded-full bg-amber-100 px-3.5 py-2 text-sm font-bold text-amber-800">
        Status: Pending doctor approval
      </span>
      <div className="flex flex-wrap justify-center gap-2.5">
        <Button to="/appointments" size="lg">
          Go to my appointments
        </Button>
        {!rescheduled && (
          <Button variant="ghost" size="lg" onClick={onReset}>
            Book another slot
          </Button>
        )}
      </div>
    </div>
  )
}

export default function BookingPage() {
  const { doctorId } = useParams()
  const [searchParams] = useSearchParams()
  const rescheduleId = searchParams.get('reschedule')
  const notify = useToast()

  const [weekStart, setWeekStart] = useState(today())
  const [pickedDate, setPickedDate] = useState(null)
  const [pickedTime, setPickedTime] = useState(null)
  const [reason, setReason] = useState('')
  const [done, setDone] = useState(null)

  const doctorQuery = useGetDoctorQuery(doctorId)
  const slotsQuery = useGetDoctorSlotsQuery(
    { doctorId, from: weekStart, days: 7, ignore: rescheduleId },
    { pollingInterval: POLL_MS, skipPollingIfUnfocused: true },
  )
  const { data: upcoming = [] } = useGetAppointmentsQuery({ scope: 'upcoming' }, { skip: !rescheduleId })
  const original = upcoming.find((item) => item.id === rescheduleId)

  const [book, bookState] = useBookAppointmentMutation()
  const [reschedule, rescheduleState] = useRescheduleAppointmentMutation()
  const submitting = bookState.isLoading || rescheduleState.isLoading
  const submitError = bookState.error ?? rescheduleState.error

  if (doctorQuery.isLoading) return <PageLoader label="Loading doctor" />
  if (doctorQuery.error) return <LoadError error={doctorQuery.error} />

  const doctor = doctorQuery.data
  const days = slotsQuery.data?.days ?? []
  const bookingWindow = slotsQuery.data?.bookingWindowDays ?? 30
  const firstOpenDay = days.find((day) => day.slots.some((slot) => slot.available))
  const activeDate = days.some((day) => day.date === pickedDate && !day.off) ? pickedDate : firstOpenDay?.date
  const activeDay = days.find((day) => day.date === activeDate)
  const slot = activeDay?.slots.find((item) => item.time === pickedTime)
  const hasSlot = Boolean(slot?.available)
  const summary = hasSlot ? `${formatDayMonth(activeDate)} · ${pickedTime}` : 'Pick a time slot'

  const nextWeek = toISODate(addDays(parseISODate(weekStart), 7))
  const canGoBack = weekStart > today()
  const canGoForward = daysBetween(today(), nextWeek) <= bookingWindow

  const moveWeek = (offset) => {
    const target = toISODate(addDays(parseISODate(weekStart), offset))
    setWeekStart(target < today() ? today() : target)
    setPickedDate(null)
    setPickedTime(null)
  }

  const confirm = async () => {
    const body = { date: activeDate, startTime: pickedTime }
    const result = rescheduleId
      ? await reschedule({ id: rescheduleId, ...body })
      : await book({ doctorId, ...body, reason })
    if (result.error) {
      if (result.error.status === 409) {
        setPickedTime(null)
        slotsQuery.refetch()
      }
      notify(errorMessage(result.error), 'error')
      return
    }
    setDone({ summary })
  }

  const reset = () => {
    setDone(null)
    setPickedTime(null)
    setReason('')
    bookState.reset()
  }

  return (
    <>
      <Link
        to={rescheduleId ? '/appointments' : '/doctors'}
        className="flex items-center gap-1.5 self-start text-sm font-bold"
      >
        <ArrowLeftIcon size={16} />
        {rescheduleId ? 'My appointments' : 'All doctors'}
      </Link>
      <div className="flex flex-wrap items-start gap-6">
        <DoctorProfileCard doctor={doctor} />

        <section className="flex min-w-0 flex-[999_1_30rem] flex-col gap-5.5 rounded-hero border border-slate-200 bg-white p-5 sm:p-7">
          {done ? (
            <BookingDone
              doctor={doctor}
              summary={done.summary}
              rescheduled={Boolean(rescheduleId)}
              onReset={reset}
            />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[1.375rem] font-extrabold tracking-tight">
                  {rescheduleId ? 'Pick a new time' : 'Choose a time'} ·{' '}
                  {formatMonthYear(activeDate ?? weekStart)}
                </h2>
                <span className="flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1.5 text-small font-semibold text-brand-800">
                  <span className="size-2 animate-live rounded-full bg-brand-500 motion-reduce:animate-none" />
                  Live availability
                </span>
              </div>

              {original && (
                <Alert tone="warning">
                  Currently booked for {formatDayMonth(original.date)} at {original.startTime}. Your old time
                  is released when you confirm.
                </Alert>
              )}

              <div className="flex items-center justify-between gap-2">
                <Button variant="secondary" size="sm" disabled={!canGoBack} onClick={() => moveWeek(-7)}>
                  ← Earlier
                </Button>
                <Button variant="secondary" size="sm" disabled={!canGoForward} onClick={() => moveWeek(7)}>
                  Later →
                </Button>
              </div>

              {slotsQuery.isLoading ? (
                <PageLoader label="Checking open slots" />
              ) : slotsQuery.error ? (
                <LoadError error={slotsQuery.error} onRetry={slotsQuery.refetch} />
              ) : (
                <>
                  <DayStrip
                    days={days}
                    selected={activeDate}
                    onSelect={(date) => {
                      setPickedDate(date)
                      setPickedTime(null)
                    }}
                  />
                  {activeDay ? (
                    <div className="flex flex-col gap-2.5">
                      <p className="text-sm font-bold text-slate-600">{formatDayMonth(activeDay.date)}</p>
                      <SlotGrid
                        slots={activeDay.slots}
                        selected={pickedTime}
                        onSelect={setPickedTime}
                        currentTime={original?.date === activeDay.date ? original.startTime : null}
                      />
                    </div>
                  ) : (
                    <p className="rounded-field bg-canvas px-4 py-6 text-center text-sm text-slate-600">
                      No open days this week. Try the next week.
                    </p>
                  )}
                </>
              )}

              {hasSlot && (
                <div className="flex items-center gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3.5 text-sm font-semibold text-brand-800">
                  <CheckIcon size={20} strokeWidth={2.6} />
                  {pickedTime} is free. Confirm to reserve it.
                </div>
              )}

              {!rescheduleId && (
                <TextAreaField
                  label="Reason for visit"
                  optional
                  maxLength={500}
                  placeholder="e.g. Follow-up on blood pressure readings"
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                />
              )}

              {submitError && submitError.status !== 409 && (
                <Alert tone="error">{errorMessage(submitError)}</Alert>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
                <div>
                  <p className="text-small text-slate-500">Your appointment</p>
                  <p className="text-[1.0625rem] font-extrabold">{summary}</p>
                </div>
                <Button size="lg" disabled={!hasSlot} loading={submitting} onClick={confirm}>
                  {rescheduleId ? 'Confirm new time' : 'Confirm booking'}
                </Button>
              </div>
            </>
          )}
        </section>
      </div>
    </>
  )
}
