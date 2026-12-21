import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { errorMessage } from '@/lib/api'
import { formatShortDate } from '@/lib/dates'
import { applyServerErrors } from '@/lib/forms'
import { fullName } from '@/lib/people'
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
  TextField,
} from '@/components/ui'
import { useGetPatientProfileQuery, useUpdatePatientProfileMutation } from '../profileApi'
import { patientProfileSchema } from '../schemas'
import ChangePasswordCard from '../components/ChangePasswordCard'
import ProfileShell from '../components/ProfileShell'

function PatientForm({ profile }) {
  const notify = useToast()
  const [save, { isLoading, error }] = useUpdatePatientProfileMutation()
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(patientProfileSchema),
    defaultValues: {
      firstName: profile.firstName,
      lastName: profile.lastName,
      phone: profile.phone ?? '',
      dateOfBirth: profile.dateOfBirth ?? '',
      gender: profile.gender ?? '',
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
      <h2 className="text-lg font-bold">Personal details</h2>
      {error && !error.data?.errors && <Alert tone="error">{errorMessage(error)}</Alert>}
      <div className="grid gap-3.5 sm:grid-cols-2">
        <TextField
          label="First name"
          autoComplete="given-name"
          error={errors.firstName?.message}
          {...register('firstName')}
        />
        <TextField
          label="Last name"
          autoComplete="family-name"
          error={errors.lastName?.message}
          {...register('lastName')}
        />
      </div>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <TextField label="Email" value={profile.email} disabled hint="Contact support to change your email" />
        <TextField
          label="Phone"
          type="tel"
          autoComplete="tel"
          optional
          error={errors.phone?.message}
          {...register('phone')}
        />
      </div>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <TextField
          label="Date of birth"
          type="date"
          optional
          error={errors.dateOfBirth?.message}
          {...register('dateOfBirth')}
        />
        <SelectField label="Gender" optional error={errors.gender?.message} {...register('gender')}>
          <option value="">Prefer not to say</option>
          <option value="female">Female</option>
          <option value="male">Male</option>
        </SelectField>
      </div>
      <Button type="submit" size="lg" loading={isLoading} disabled={!isDirty} className="self-start">
        Save changes
      </Button>
    </Panel>
  )
}

export default function PatientProfilePage() {
  const { data: profile, isLoading, error, refetch } = useGetPatientProfileQuery()

  return (
    <>
      <PageHeader title="My profile" description="Keep your details up to date so doctors can reach you." />
      {isLoading ? (
        <PageLoader />
      ) : error ? (
        <LoadError error={error} onRetry={refetch} />
      ) : (
        <ProfileShell
          main={<PatientForm profile={profile} />}
          side={
            <>
              <Panel className="flex items-center gap-4 p-5.5">
                <Avatar person={profile} size="lg" />
                <div>
                  <p className="text-lg font-bold">{fullName(profile)}</p>
                  <p className="text-sm text-slate-500">
                    Patient since {formatShortDate(new Date(profile.createdAt))}
                  </p>
                </div>
              </Panel>
              <ChangePasswordCard />
            </>
          }
        />
      )}
    </>
  )
}
