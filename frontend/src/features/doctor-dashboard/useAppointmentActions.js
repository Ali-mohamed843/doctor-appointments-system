import { useUpdateAppointmentStatusMutation } from '@/features/appointments/appointmentsApi'
import { errorMessage } from '@/lib/api'
import { useToast } from '@/lib/toast'

const MESSAGES = {
  confirmed: 'Appointment approved. The patient has been emailed.',
  cancelled: 'Request declined. The patient has been emailed.',
  completed: 'Visit marked as completed.',
}

export function useAppointmentActions() {
  const notify = useToast()
  const [updateStatus, { isLoading, originalArgs }] = useUpdateAppointmentStatusMutation()

  const setStatus = async (appointment, status, note) => {
    const result = await updateStatus({ id: appointment.id, status, ...(note !== undefined && { note }) })
    notify(result.error ? errorMessage(result.error) : MESSAGES[status], result.error ? 'error' : 'success')
    return !result.error
  }

  const busyId = isLoading ? originalArgs?.id : null

  return { setStatus, busyId }
}
