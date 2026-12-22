import { useTranslation } from 'react-i18next'
import { useUpdateAppointmentStatusMutation } from '@/features/appointments/appointmentsApi'
import { errorMessage } from '@/lib/api'
import { useToast } from '@/lib/toast'

export function useAppointmentActions() {
  const { t } = useTranslation()
  const notify = useToast()
  const [updateStatus, { isLoading, originalArgs }] = useUpdateAppointmentStatusMutation()

  const setStatus = async (appointment, status, note) => {
    const result = await updateStatus({ id: appointment.id, status, ...(note !== undefined && { note }) })
    notify(
      result.error ? errorMessage(result.error) : t(`doctor.messages.${status}`),
      result.error ? 'error' : 'success',
    )
    return !result.error
  }

  const busyId = isLoading ? originalArgs?.id : null

  return { setStatus, busyId }
}
