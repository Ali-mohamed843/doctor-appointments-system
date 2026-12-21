import { useState } from 'react'
import { useUpdateAppointmentNoteMutation } from '@/features/appointments/appointmentsApi'
import { errorMessage } from '@/lib/api'
import { fullName } from '@/lib/people'
import { useToast } from '@/lib/toast'
import { Button, Modal, TextAreaField } from '@/components/ui'

function NoteForm({ appointment, onClose }) {
  const notify = useToast()
  const [note, setNote] = useState(appointment.doctorNote ?? '')
  const [saveNote, { isLoading }] = useUpdateAppointmentNoteMutation()

  const save = async () => {
    const result = await saveNote({ id: appointment.id, note })
    notify(result.error ? errorMessage(result.error) : 'Note saved.', result.error ? 'error' : 'success')
    if (!result.error) onClose()
  }

  return (
    <>
      <TextAreaField
        label="Note"
        rows={4}
        maxLength={500}
        hint="The patient sees this on their appointment."
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      <div className="flex justify-end gap-2.5">
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
        <Button loading={isLoading} onClick={save}>
          Save note
        </Button>
      </div>
    </>
  )
}

export default function NoteModal({ appointment, onClose }) {
  return (
    <Modal
      open={Boolean(appointment)}
      onClose={onClose}
      title="Note for the patient"
      description={appointment && fullName(appointment.patient)}
    >
      {appointment && <NoteForm key={appointment.id} appointment={appointment} onClose={onClose} />}
    </Modal>
  )
}
