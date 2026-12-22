import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { emailField } from '@/features/auth/schemas'
import { doctorProfileSchema } from '@/features/profile/schemas'
import { useGetSpecialtiesQuery } from '@/features/specialties/specialtiesApi'
import { specialtyName } from '@/i18n'
import { errorMessage } from '@/lib/api'
import { applyServerErrors } from '@/lib/forms'
import { useToast } from '@/lib/toast'
import { Alert, Button, Modal, PageLoader, SelectField, TextAreaField, TextField } from '@/components/ui'
import { useCreateDoctorMutation, useGetAdminDoctorQuery, useUpdateDoctorMutation } from '../adminApi'

const createSchema = doctorProfileSchema.extend({
  email: emailField,
  licenseNumber: z.string().trim().min(1, 'validation.license').max(30, 'validation.tooLong'),
})

const editSchema = doctorProfileSchema.extend({
  licenseNumber: z.string().trim().max(30, 'validation.tooLong'),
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
  const { t } = useTranslation()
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
    notify(isEdit ? t('admin.doctorForm.updated') : t('admin.doctorForm.added'))
    onClose()
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex max-h-[70vh] flex-col gap-4 overflow-y-auto pe-1"
    >
      {error && !error.data?.errors && <Alert tone="error">{errorMessage(error)}</Alert>}
      <div className="grid gap-3.5 sm:grid-cols-2">
        <TextField
          label={t('auth.fields.firstName')}
          error={errors.firstName?.message}
          {...register('firstName')}
        />
        <TextField
          label={t('auth.fields.lastName')}
          error={errors.lastName?.message}
          {...register('lastName')}
        />
      </div>
      {isEdit ? (
        <TextField label={t('auth.fields.email')} type="email" value={doctor.email} disabled />
      ) : (
        <TextField
          label={t('auth.fields.email')}
          type="email"
          error={errors.email?.message}
          {...register('email')}
        />
      )}
      <div className="grid gap-3.5 sm:grid-cols-2">
        <SelectField
          label={t('auth.fields.specialty')}
          error={errors.specialtyId?.message}
          {...register('specialtyId')}
        >
          <option value="">{t('common.choose')}</option>
          {specialties.map((specialty) => (
            <option key={specialty.id} value={specialty.id}>
              {specialtyName(specialty)}
            </option>
          ))}
        </SelectField>
        <TextField
          label={t('auth.fields.license')}
          dir="ltr"
          error={errors.licenseNumber?.message}
          {...register('licenseNumber')}
        />
        <TextField
          label={t('profile.fields.years')}
          type="number"
          min="0"
          error={errors.experienceYears?.message}
          {...register('experienceYears', { valueAsNumber: true })}
        />
        <TextField
          label={t('admin.doctorForm.fee')}
          type="number"
          min="0"
          error={errors.fee?.message}
          {...register('fee', { valueAsNumber: true })}
        />
        <TextField
          label={t('profile.fields.clinic')}
          optional
          error={errors.clinicName?.message}
          {...register('clinicName')}
        />
        <TextField
          label={t('profile.fields.location')}
          optional
          error={errors.location?.message}
          {...register('location')}
        />
      </div>
      <TextField
        label={t('profile.fields.phone')}
        type="tel"
        optional
        error={errors.phone?.message}
        {...register('phone')}
      />
      <TextAreaField
        label={t('profile.fields.bio')}
        optional
        error={errors.bio?.message}
        {...register('bio')}
      />
      <div className="flex justify-end gap-2.5">
        <Button variant="outline" onClick={onClose}>
          {t('common.actions.close')}
        </Button>
        <Button type="submit" variant="accent" loading={createState.isLoading || updateState.isLoading}>
          {isEdit ? t('admin.doctorForm.save') : t('admin.doctorForm.add')}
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
  const { t } = useTranslation()
  const open = Boolean(state)
  const isEdit = state?.mode === 'edit'
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? t('admin.doctorForm.editTitle') : t('admin.doctorForm.addTitle')}
      description={isEdit ? undefined : t('admin.doctorForm.description')}
    >
      {open && <DoctorFormBody state={state} onClose={onClose} />}
    </Modal>
  )
}
