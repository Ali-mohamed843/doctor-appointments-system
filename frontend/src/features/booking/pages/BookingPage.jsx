import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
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
import { Alert, ArrowLeftIcon, Button, LoadError, PageLoader } from '@/components/ui'
import { formatFee } from '@/features/doctors/format'
import { summarizeWorkingDays } from '../workingDays'
import DayStrip from '../components/DayStrip'
import DoctorProfileCard from '../components/DoctorProfileCard'
import SlotGrid from '../components/SlotGrid'

const POLL_MS = 30000

function BookingDone({ doctor, booked, rescheduled, onReset }) {
  const { t } = useTranslation()
  const summary = t('booking.panel.summary', { day: formatDayMonth(booked.date), time: booked.time })

  return (
    <div className="flex flex-col items-start gap-4.5">
      <span className="flex size-18 animate-pop items-center justify-center rounded-full bg-ember">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="m5 12 5 5 9-10"
            stroke="#17120E"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="40"
            strokeDashoffset="40"
          >
            <animate
              attributeName="stroke-dashoffset"
              from="40"
              to="0"
              begin="0.3s"
              dur="0.7s"
              fill="freeze"
            />
          </path>
        </svg>
      </span>
      <p className="font-display text-[2.125rem] leading-[1.05] font-bold">
        {rescheduled ? t('booking.done.moved') : t('booking.done.sent')}
      </p>
      <p className="leading-relaxed text-mist">
        <Trans
          i18nKey="booking.done.text"
          values={{ summary, doctor: doctorName(doctor) }}
          components={{ b: <b className="text-honey" /> }}
        />
      </p>
      <Link
        to="/appointments"
        className="flex min-h-13 items-center rounded-control bg-bone px-5.5 font-bold text-ink hover:text-ink"
      >
        {t('booking.done.visits')}
      </Link>
      {!rescheduled && (
        <button
          type="button"
          onClick={onReset}
          className="py-2 text-sm font-semibold text-bone underline underline-offset-4 hover:text-ember"
        >
          {t('booking.done.another')}
        </button>
      )}
    </div>
  )
}

export default function BookingPage() {
  const { t } = useTranslation()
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

  if (doctorQuery.isLoading) return <PageLoader label={t('booking.loadingDoctor')} />
  if (doctorQuery.error) return <LoadError error={doctorQuery.error} />

  const doctor = doctorQuery.data
  const days = slotsQuery.data?.days ?? []
  const bookingWindow = slotsQuery.data?.bookingWindowDays ?? 30
  const firstOpenDay = days.find((day) => day.slots.some((slot) => slot.available))
  const activeDate = days.some((day) => day.date === pickedDate && !day.off) ? pickedDate : firstOpenDay?.date
  const activeDay = days.find((day) => day.date === activeDate)
  const slot = activeDay?.slots.find((item) => item.time === pickedTime)
  const hasSlot = Boolean(slot?.available)
  const summary = hasSlot
    ? t('booking.panel.summary', { day: formatDayMonth(activeDate), time: pickedTime })
    : t('booking.panel.choose')
  const visitLength = t('booking.visitLength', { count: doctor.slotMinutes })
  const workingDays = summarizeWorkingDays(doctor.workingDays)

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
    setDone({ date: activeDate, time: pickedTime })
  }

  const reset = () => {
    setDone(null)
    setPickedTime(null)
    setReason('')
    bookState.reset()
  }

  return (
    <div className="mx-auto flex max-w-[77.5rem] flex-col gap-8 px-6 pt-8 pb-24">
      <Link
        to={rescheduleId ? '/appointments' : '/doctors'}
        className="flex items-center gap-1.5 self-start text-[0.9375rem] font-semibold text-stone"
      >
        <ArrowLeftIcon size={16} />
        {rescheduleId ? t('common.nav.visits') : t('booking.allDoctors')}
      </Link>

      <DoctorProfileCard doctor={doctor} />

      <div className="flex flex-wrap items-start gap-8">
        <div className="flex min-w-0 flex-[999_1_35rem] flex-col gap-8">
          <section
            aria-labelledby="pick-time"
            className="flex flex-col gap-5 rounded-[32px] border border-line bg-paper p-5 sm:p-7"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="pick-time" className="font-display text-[1.875rem] font-bold tracking-[-0.02em]">
                {rescheduleId ? t('booking.pickNewTime') : t('booking.pickTime')}
              </h2>
              <span className="flex items-center gap-2 text-sm text-muted">
                <span className="size-2 animate-live rounded-full bg-ember" />
                {visitLength} · {formatMonthYear(activeDate ?? weekStart)}
              </span>
            </div>

            {original && (
              <Alert tone="warning">
                {t('booking.current', { day: formatDayMonth(original.date), time: original.startTime })}
              </Alert>
            )}

            <div className="flex items-center justify-between gap-2">
              <Button variant="outline" size="sm" disabled={!canGoBack} onClick={() => moveWeek(-7)}>
                {t('booking.earlier')}
              </Button>
              <Button variant="outline" size="sm" disabled={!canGoForward} onClick={() => moveWeek(7)}>
                {t('booking.later')}
              </Button>
            </div>

            {slotsQuery.isLoading ? (
              <PageLoader label={t('booking.checking')} />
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
                  <SlotGrid
                    slots={activeDay.slots}
                    selected={pickedTime}
                    onSelect={setPickedTime}
                    currentTime={original?.date === activeDay.date ? original.startTime : null}
                  />
                ) : (
                  <p className="rounded-[18px] border border-dashed border-mist px-4 py-6 text-center text-sm text-stone">
                    {t('booking.closedWeek')}
                  </p>
                )}
              </>
            )}
            <p className="text-sm text-muted">{t('booking.note')}</p>
          </section>

          <section className="flex flex-col gap-4">
            <h2 className="font-display text-[1.875rem] font-bold tracking-[-0.02em]">
              {t('booking.about')}
            </h2>
            <p dir="auto" className="max-w-[42.5rem] text-[1.0625rem] leading-[1.7] text-stone">
              {doctor.bio || t('booking.noBio', { doctor: doctorName(doctor) })}
            </p>
            <div className="flex flex-wrap gap-2 text-sm">
              {[
                t('booking.approved'),
                workingDays && `${workingDays} · ${visitLength}`,
                doctor.location,
                doctor.phone,
              ]
                .filter(Boolean)
                .map((item) => (
                  <span
                    key={item}
                    dir={item === doctor.phone ? 'ltr' : undefined}
                    className="rounded-full border border-line px-3.5 py-2"
                  >
                    {item}
                  </span>
                ))}
            </div>
          </section>
        </div>

        <aside
          aria-label={t('booking.panel.label')}
          className="flex max-w-full flex-[1_1_21.25rem] flex-col gap-5 rounded-[32px] bg-ink p-7 text-bone lg:sticky lg:top-24"
        >
          {done ? (
            <BookingDone doctor={doctor} booked={done} rescheduled={Boolean(rescheduleId)} onReset={reset} />
          ) : (
            <>
              <span className="text-small font-bold tracking-[0.08em] text-ember uppercase">
                {rescheduleId ? t('booking.panel.newTime') : t('booking.panel.label')}
              </span>
              <p className="font-display text-[2.125rem] leading-[1.05] font-bold tracking-[-0.02em]">
                {summary}
              </p>
              <div className="flex justify-between border-y border-bone/20 py-3.5 text-[0.9375rem]">
                <span className="text-mist">{t('booking.panel.pay')}</span>
                <b>{formatFee(doctor.fee)}</b>
              </div>
              {!rescheduleId && (
                <label className="flex flex-col gap-2 text-sm font-semibold">
                  {t('booking.panel.reason')}
                  <textarea
                    rows={3}
                    maxLength={500}
                    placeholder={t('booking.panel.reasonExample')}
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    className="resize-y rounded-2xl border border-bone/25 bg-bone/6 px-3.5 py-3 text-[0.9375rem] font-normal text-bone outline-none placeholder:text-faint focus:border-ember"
                  />
                </label>
              )}
              {submitError && submitError.status !== 409 && (
                <Alert tone="error">{errorMessage(submitError)}</Alert>
              )}
              <Button
                variant="accent"
                size="xl"
                disabled={!hasSlot}
                loading={submitting}
                onClick={confirm}
                className="disabled:bg-bone/15 disabled:text-mist"
              >
                {rescheduleId ? t('booking.panel.confirm') : t('booking.panel.request')}
              </Button>
              <p className="text-small leading-normal text-mist">
                {rescheduleId
                  ? t('booking.panel.moveNote')
                  : t('booking.panel.requestNote', { doctor: doctorName(doctor) })}
              </p>
            </>
          )}
        </aside>
      </div>
    </div>
  )
}
