import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useGetAppointmentsQuery } from '@/features/appointments/appointmentsApi'
import { cn } from '@/lib/cn'
import { APPOINTMENT_STATUS, STATUS_LEGEND } from '@/lib/status'
import { EmptyState, LoadError, PageHeader, PageLoader, Segmented } from '@/components/ui'
import { useAppointmentActions } from '../useAppointmentActions'
import DoctorAppointmentRow from '../components/DoctorAppointmentRow'
import NoteModal from '../components/NoteModal'

const VIEWS = {
  pending: { scope: 'upcoming', status: 'pending' },
  upcoming: { scope: 'upcoming' },
  past: { scope: 'past' },
}

export default function DoctorAppointmentsPage() {
  const { t } = useTranslation()
  const [view, setView] = useState('upcoming')
  const [noteFor, setNoteFor] = useState(null)
  const { data = [], isLoading, error, refetch } = useGetAppointmentsQuery(VIEWS[view])
  const { setStatus, busyId } = useAppointmentActions()

  return (
    <>
      <PageHeader
        eyebrow={t('doctor.eyebrow')}
        title={t('doctor.appointments.title')}
        description={t('doctor.appointments.description')}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label={t('doctor.appointments.view')}
          value={view}
          onChange={setView}
          options={Object.keys(VIEWS).map((value) => ({
            value,
            label: t(`doctor.appointments.views.${value}`),
          }))}
        />
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-small text-stone">
          {STATUS_LEGEND.map((key) => (
            <span key={key} className="flex items-center gap-2">
              <span className={cn('size-2.5 rounded-full', APPOINTMENT_STATUS[key].dot)} />
              {t(`common.appointmentStatus.${key}.label`)}
            </span>
          ))}
        </div>
      </div>
      {isLoading ? (
        <PageLoader label={t('doctor.appointments.loading')} />
      ) : error ? (
        <LoadError error={error} onRetry={refetch} />
      ) : data.length ? (
        <div className="flex flex-col border-t border-ink" role="tabpanel">
          {data.map((appointment) => (
            <DoctorAppointmentRow
              key={appointment.id}
              appointment={appointment}
              busy={busyId === appointment.id}
              onStatus={(item, status) => setStatus(item, status)}
              onNote={setNoteFor}
            />
          ))}
        </div>
      ) : (
        <EmptyState title={t(`doctor.appointments.empty.${view}`)} />
      )}
      <NoteModal appointment={noteFor} onClose={() => setNoteFor(null)} />
    </>
  )
}
