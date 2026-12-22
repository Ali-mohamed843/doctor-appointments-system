import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { Link } from 'react-router'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { useGetSettingsQuery } from '@/features/profile/profileApi'
import { cn } from '@/lib/cn'
import { errorMessage } from '@/lib/api'
import { formatDayMonth } from '@/lib/dates'
import { doctorName, fullName } from '@/lib/people'
import { useToast } from '@/lib/toast'
import { Button, EmptyState, LoadError, Modal, PageLoader, Panel, PlusIcon, Segmented } from '@/components/ui'
import { useCancelAppointmentMutation, useGetAppointmentsQuery } from '../appointmentsApi'
import { canChange } from '../changeWindow'
import NextVisitCard from '../components/NextVisitCard'
import PatientAppointmentRow from '../components/PatientAppointmentRow'
import StatusMeaningCard from '../components/StatusMeaningCard'

export default function PatientAppointmentsPage() {
  const { t } = useTranslation()
  const notify = useToast()
  const user = useSelector(selectCurrentUser)
  const [tab, setTab] = useState('upcoming')
  const [toCancel, setToCancel] = useState(null)
  const { data: settings } = useGetSettingsQuery()
  const windowHours = settings?.cancellationWindowHours ?? 24
  const upcoming = useGetAppointmentsQuery({ scope: 'upcoming' })
  const past = useGetAppointmentsQuery({ scope: 'past' })
  const list = tab === 'upcoming' ? upcoming : past
  const [cancel, { isLoading: cancelling }] = useCancelAppointmentMutation()

  const next = upcoming.data?.[0]
  const tabs = [
    { value: 'upcoming', label: t('visits.upcoming'), count: upcoming.data?.length },
    { value: 'past', label: t('visits.past'), count: past.data?.length },
  ]

  const confirmCancel = async () => {
    const result = await cancel(toCancel.id)
    setToCancel(null)
    notify(
      result.error ? errorMessage(result.error) : t('visits.cancelled'),
      result.error ? 'error' : 'success',
    )
  }

  const details = [
    { label: t('visits.details.name'), value: fullName(user) },
    { label: t('visits.details.email'), value: user?.email, dir: 'ltr' },
    { label: t('visits.details.phone'), value: user?.phone, dir: 'ltr' },
  ].filter((item) => item.value)

  return (
    <div className="mx-auto flex w-full max-w-[77.5rem] flex-col gap-10 px-6 pt-14 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="animate-rise font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-none font-extrabold tracking-[-0.045em]">
          <Trans i18nKey="visits.title" values={{ name: user?.firstName }} components={{ br: <br /> }} />
        </h1>
        <Button to="/doctors" size="lg" className="nudge">
          <PlusIcon size={18} strokeWidth={2.6} />
          {t('common.nav.book')}
        </Button>
      </div>

      {next && (
        <NextVisitCard
          appointment={next}
          canReschedule={canChange(next, windowHours)}
          onCancel={setToCancel}
        />
      )}

      <div className="flex flex-wrap items-start gap-10">
        <section className="flex min-w-0 flex-[999_1_35rem] flex-col gap-5">
          <Segmented options={tabs} value={tab} onChange={setTab} label={t('visits.tabs')} />

          {list.isLoading ? (
            <PageLoader label={t('visits.loading')} />
          ) : list.error ? (
            <LoadError error={list.error} onRetry={list.refetch} />
          ) : list.data.length ? (
            <div className="flex flex-col border-t border-ink" role="tabpanel">
              {list.data.map((appointment) => (
                <PatientAppointmentRow
                  key={appointment.id}
                  appointment={appointment}
                  changeable={tab === 'upcoming' && canChange(appointment, windowHours)}
                  onCancel={setToCancel}
                />
              ))}
              {tab === 'upcoming' && (
                <p className="pt-4 text-sm text-muted">{t('visits.window', { count: windowHours })}</p>
              )}
            </div>
          ) : (
            <EmptyState
              title={tab === 'upcoming' ? t('visits.emptyUpcoming') : t('visits.emptyPast')}
              description={tab === 'upcoming' ? t('visits.emptyText') : undefined}
              action={
                tab === 'upcoming' && (
                  <Button to="/doctors" variant="accent" size="lg">
                    {t('common.nav.findDoctor')}
                  </Button>
                )
              }
            />
          )}
        </section>

        <aside className="flex flex-[1_1_18.75rem] flex-col gap-4">
          <Panel className="flex flex-col gap-3.5 p-6">
            <h2 className="text-lg font-bold">{t('visits.details.title')}</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2.5 text-[0.9375rem]">
              {details.map((item) => (
                <div key={item.label} className="contents">
                  <dt className="text-muted">{item.label}</dt>
                  <dd dir={item.dir} className={cn('min-w-0 truncate', item.dir && 'rtl:text-right')}>
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
            <Link to="/profile" className="self-start font-semibold underline underline-offset-4">
              {t('visits.details.edit')}
            </Link>
          </Panel>
          <StatusMeaningCard />
        </aside>
      </div>

      <Modal
        open={Boolean(toCancel)}
        onClose={() => setToCancel(null)}
        title={t('visits.confirm.title')}
        description={
          toCancel &&
          t('visits.confirm.text', {
            doctor: doctorName(toCancel.doctor),
            day: formatDayMonth(toCancel.date),
            time: toCancel.startTime,
          })
        }
      >
        <div className="flex justify-end gap-2.5">
          <Button variant="outline" onClick={() => setToCancel(null)}>
            {t('visits.confirm.keep')}
          </Button>
          <Button variant="danger" loading={cancelling} onClick={confirmCancel}>
            {t('visits.cancelVisit')}
          </Button>
        </div>
      </Modal>
    </div>
  )
}
