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
  Badge,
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
import SectionTitle from '../components/SectionTitle'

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
    <Panel as="form" onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5 p-7">
      {error && !error.data?.errors && <Alert tone="error">{errorMessage(error)}</Alert>}
      <SectionTitle title="Contact" description="How the clinic and admins reach you." />
      <div className="grid gap-3.5 sm:grid-cols-2">
        <TextField label="First name" error={errors.firstName?.message} {...register('firstName')} />
        <TextField label="Last name" error={errors.lastName?.message} {...register('lastName')} />
        <TextField label="Email" value={profile.email} disabled />
        <TextField label="Phone" type="tel" optional error={errors.phone?.message} {...register('phone')} />
      </div>

      <div className="mt-3">
        <SectionTitle title="Practice" description="Patients compare these when they choose a doctor." />
      </div>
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
      <Button
        type="submit"
        variant="accent"
        size="lg"
        loading={isLoading}
        disabled={!isDirty}
        className="self-start"
      >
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
      <PageHeader
        eyebrow="Your public page"
        title="Profile"
        description="This is what patients see when they choose a doctor."
      />
      {isLoading || specialtiesQuery.isLoading ? (
        <PageLoader />
      ) : error ? (
        <LoadError error={error} onRetry={refetch} />
      ) : (
        <ProfileShell
          main={<DoctorForm profile={profile} specialties={specialtiesQuery.data ?? []} />}
          side={
            <>
              <Panel tone="ink" className="flex flex-col gap-5 dots p-6">
                <div className="flex items-center gap-4">
                  <Avatar person={profile} size="lg" tone="bg-ember-soft text-ember-ink" />
                  <div className="min-w-0">
                    <p className="truncate text-lg font-bold">{doctorName(profile)}</p>
                    <p className="text-sm text-mist">{profile.specialty?.name}</p>
                  </div>
                </div>
                <dl className="grid grid-cols-3 gap-3 border-t border-bone/15 pt-4">
                  <div>
                    <dt className="text-small text-mist">Experience</dt>
                    <dd className="font-display text-2xl font-bold">{profile.experienceYears} yrs</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-small text-mist">Visit fee</dt>
                    <dd className="font-display text-2xl font-bold">{profile.fee} EGP</dd>
                  </div>
                </dl>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-mist">Account status</span>
                  {profile.status === 'active' ? (
                    <Badge className="bg-bone text-ink">Active</Badge>
                  ) : (
                    <UserStatusBadge status={profile.status} />
                  )}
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
