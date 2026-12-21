import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { emailField } from '@/features/auth/schemas'
import { doctorProfileSchema } from '@/features/profile/schemas'
import { useGetSpecialtiesQuery } from '@/features/specialties/specialtiesApi'
import { errorMessage } from '@/lib/api'
import { applyServerErrors } from '@/lib/forms'
import { useToast } from '@/lib/toast'
import { Alert, Button, Modal, PageLoader, SelectField, TextAreaField, TextField } from '@/components/ui'
import { useCreateDoctorMutation, useGetAdminDoctorQuery, useUpdateDoctorMutation } from '../adminApi'

const createSchema = doctorProfileSchema.extend({
  email: emailField,
  licenseNumber: z.string().trim().min(1, 'License number is required').max(30),
})

const editSchema = doctorProfileSchema.extend({
  licenseNumber: z.string().trim().max(30),
})

const EMPTY = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  specialtyId: '',
  licenseNumber: '',
  experienceYears: 0,
  fee: 0,
  clinicName: '',
  location: '',
  bio: '',
}

function DoctorForm({ doctor, specialties, onClose }) {
  const notify = useToast()
  const isEdit = Boolean(doctor)
  const [createDoctor, createState] = useCreateDoctorMutation()
  const [updateDoctor, updateState] = useUpdateDoctorMutation()
  const error = createState.error ?? updateState.error
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(isEdit ? editSchema : createSchema),
    defaultValues: doctor ? { ...EMPTY, ...doctor } : EMPTY,
  })

  const onSubmit = async (values) => {
    const result = isEdit ? await updateDoctor({ id: doctor.id, ...values }) : await createDoctor(values)
    if (result.error) {
      applyServerErrors(result.error, setError)
      return
    }
    notify(isEdit ? 'Doctor updated.' : 'Doctor added. They will get an email to set a password.')
    onClose()
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto pr-1"
    >
      {error && !error.data?.errors && <Alert tone="error">{errorMessage(error)}</Alert>}
      <div className="grid gap-3.5 sm:grid-cols-2">
        <TextField label="First name" error={errors.firstName?.message} {...register('firstName')} />
        <TextField label="Last name" error={errors.lastName?.message} {...register('lastName')} />
      </div>
      {isEdit ? (
        <TextField label="Email" value={doctor.email} disabled />
      ) : (
        <TextField label="Email" type="email" error={errors.email?.message} {...register('email')} />
      )}
      <div className="grid gap-3.5 sm:grid-cols-2">
        <SelectField label="Specialty" error={errors.specialtyId?.message} {...register('specialtyId')}>
          <option value="">Choose…</option>
          {specialties.map((specialty) => (
            <option key={specialty.id} value={specialty.id}>
              {specialty.name}
            </option>
          ))}
        </SelectField>
        <TextField
          label="License number"
          error={errors.licenseNumber?.message}
          {...register('licenseNumber')}
        />
        <TextField
          label="Years of experience"
          type="number"
          min="0"
          error={errors.experienceYears?.message}
          {...register('experienceYears', { valueAsNumber: true })}
        />
        <TextField
          label="Fee (EGP)"
          type="number"
          min="0"
          error={errors.fee?.message}
          {...register('fee', { valueAsNumber: true })}
        />
        <TextField
          label="Clinic name"
          optional
          error={errors.clinicName?.message}
          {...register('clinicName')}
        />
        <TextField label="Location" optional error={errors.location?.message} {...register('location')} />
      </div>
      <TextField label="Phone" type="tel" optional error={errors.phone?.message} {...register('phone')} />
      <TextAreaField label="Bio" optional error={errors.bio?.message} {...register('bio')} />
      <div className="flex justify-end gap-2.5">
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
        <Button type="submit" variant="accent" loading={createState.isLoading || updateState.isLoading}>
          {isEdit ? 'Save doctor' : 'Add doctor'}
        </Button>
      </div>
    </form>
  )
}

function EditDoctor({ id, specialties, onClose }) {
  const { data, isLoading, error } = useGetAdminDoctorQuery(id)
  if (isLoading) return <PageLoader />
  if (error) return <Alert tone="error">{errorMessage(error)}</Alert>
  return <DoctorForm doctor={data} specialties={specialties} onClose={onClose} />
}

function DoctorFormBody({ state, onClose }) {
  const { data: specialties, isLoading } = useGetSpecialtiesQuery()
  if (isLoading) return <PageLoader />
  if (state.mode === 'edit')
    return <EditDoctor id={state.id} specialties={specialties ?? []} onClose={onClose} />
  return <DoctorForm specialties={specialties ?? []} onClose={onClose} />
}

export default function DoctorFormModal({ state, onClose }) {
  const open = Boolean(state)
  const isEdit = state?.mode === 'edit'
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit doctor' : 'Add a doctor'}
      description={isEdit ? undefined : 'They will receive an email to set their password.'}
    >
      {open && <DoctorFormBody state={state} onClose={onClose} />}
    </Modal>
  )
}
