import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useUpdateAppointmentNoteMutation } from '@/features/appointments/appointmentsApi'
import { errorMessage } from '@/lib/api'
import { fullName } from '@/lib/people'
import { useToast } from '@/lib/toast'
import { Button, Modal, TextAreaField } from '@/components/ui'

function NoteForm({ appointment, onClose }) {
  const { t } = useTranslation()
  const notify = useToast()
  const [note, setNote] = useState(appointment.doctorNote ?? '')
  const [saveNote, { isLoading }] = useUpdateAppointmentNoteMutation()

  const save = async () => {
    const result = await saveNote({ id: appointment.id, note })
    notify(
      result.error ? errorMessage(result.error) : t('doctor.note.saved'),
      result.error ? 'error' : 'success',
    )
    if (!result.error) onClose()
  }

  return (
    <>
      <TextAreaField
        label={t('doctor.note.label')}
        rows={4}
        maxLength={500}
        hint={t('doctor.note.hint')}
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      <div className="flex justify-end gap-2.5">
        <Button variant="outline" onClick={onClose}>
          {t('common.actions.close')}
        </Button>
        <Button loading={isLoading} onClick={save}>
          {t('doctor.note.save')}
        </Button>
      </div>
    </>
  )
}

export default function NoteModal({ appointment, onClose }) {
  const { t } = useTranslation()

  return (
    <Modal
      open={Boolean(appointment)}
      onClose={onClose}
      title={t('doctor.note.title')}
      description={appointment && fullName(appointment.patient)}
    >
      {appointment && <NoteForm key={appointment.id} appointment={appointment} onClose={onClose} />}
    </Modal>
  )
}
