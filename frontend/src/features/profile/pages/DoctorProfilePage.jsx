import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useGetSpecialtiesQuery } from '@/features/specialties/specialtiesApi'
import { errorMessage } from '@/lib/api'
import { applyServerErrors } from '@/lib/forms'
import { doctorName } from '@/lib/people'
import { useToast } from '@/lib/toast'
import {
  Alert,
  Avatar,
  Button,
  LoadError,
  PageHeader,
  PageLoader,
  Panel,
  SelectField,
  TextAreaField,
  TextField,
  UserStatusBadge,
} from '@/components/ui'
import { useGetDoctorProfileQuery, useUpdateDoctorProfileMutation } from '../profileApi'
import { doctorProfileSchema } from '../schemas'
import ChangePasswordCard from '../components/ChangePasswordCard'
import ProfileShell from '../components/ProfileShell'

function DoctorForm({ profile, specialties }) {
  const notify = useToast()
  const [save, { isLoading, error }] = useUpdateDoctorProfileMutation()
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(doctorProfileSchema),
    defaultValues: {
      firstName: profile.firstName,
      lastName: profile.lastName,
      phone: profile.phone ?? '',
      specialtyId: profile.specialtyId,
      experienceYears: profile.experienceYears,
      fee: profile.fee,
      clinicName: profile.clinicName,
      location: profile.location,
      bio: profile.bio,
    },
  })

  const onSubmit = async (values) => {
    const result = await save(values)
    if (result.error) {
      applyServerErrors(result.error, setError)
      return
    }
    reset(values)
    notify('Profile saved.')
  }

  return (
    <Panel as="form" onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5 p-6">
      {error && !error.data?.errors && <Alert tone="error">{errorMessage(error)}</Alert>}
      <h2 className="text-lg font-bold">Contact</h2>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <TextField label="First name" error={errors.firstName?.message} {...register('firstName')} />
        <TextField label="Last name" error={errors.lastName?.message} {...register('lastName')} />
        <TextField label="Email" value={profile.email} disabled />
        <TextField label="Phone" type="tel" optional error={errors.phone?.message} {...register('phone')} />
      </div>

      <h2 className="mt-2 text-lg font-bold">Practice</h2>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <SelectField label="Specialty" error={errors.specialtyId?.message} {...register('specialtyId')}>
          {specialties.map((specialty) => (
            <option key={specialty.id} value={specialty.id}>
              {specialty.name}
            </option>
          ))}
        </SelectField>
        <TextField label="License number" value={profile.licenseNumber} disabled />
        <TextField
          label="Years of experience"
          type="number"
          min="0"
          error={errors.experienceYears?.message}
          {...register('experienceYears', { valueAsNumber: true })}
        />
        <TextField
          label="Fee per visit (EGP)"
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
        <TextField
          label="Location"
          optional
          placeholder="e.g. Nasr City, Cairo"
          error={errors.location?.message}
          {...register('location')}
        />
      </div>
      <TextAreaField
        label="Bio"
        rows={4}
        hint="Patients see this on your profile."
        error={errors.bio?.message}
        {...register('bio')}
      />
      <Button type="submit" size="lg" loading={isLoading} disabled={!isDirty} className="self-start">
        Save changes
      </Button>
    </Panel>
  )
}

export default function DoctorProfilePage() {
  const { data: profile, isLoading, error, refetch } = useGetDoctorProfileQuery()
  const specialtiesQuery = useGetSpecialtiesQuery()

  return (
    <>
      <PageHeader title="Profile" description="This is what patients see when they choose a doctor." />
      {isLoading || specialtiesQuery.isLoading ? (
        <PageLoader />
      ) : error ? (
        <LoadError error={error} onRetry={refetch} />
      ) : (
        <ProfileShell
          main={<DoctorForm profile={profile} specialties={specialtiesQuery.data ?? []} />}
          side={
            <>
              <Panel className="flex flex-col gap-4 p-5.5">
                <div className="flex items-center gap-4">
                  <Avatar person={profile} size="lg" />
                  <div className="min-w-0">
                    <p className="truncate text-lg font-bold">{doctorName(profile)}</p>
                    <p className="text-sm text-slate-500">{profile.specialty?.name}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Account status</span>
                  <UserStatusBadge status={profile.status} />
                </div>
                {profile.status === 'pending' && (
                  <Alert tone="warning">
                    An admin is reviewing your profile. Patients can book you once it is approved.
                  </Alert>
                )}
              </Panel>
              <ChangePasswordCard />
            </>
          }
        />
      )}
    </>
  )
}
