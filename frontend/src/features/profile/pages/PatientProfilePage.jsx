import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { errorMessage } from '@/lib/api'
import { formatShortDate } from '@/lib/dates'
import { applyServerErrors } from '@/lib/forms'
import { fullName } from '@/lib/people'
import { useToast } from '@/lib/toast'
import { Alert, Avatar, Button, LoadError, PageLoader, Panel, SelectField, TextField } from '@/components/ui'
import { useGetPatientProfileQuery, useUpdatePatientProfileMutation } from '../profileApi'
import { patientProfileSchema } from '../schemas'
import ChangePasswordCard from '../components/ChangePasswordCard'
import ProfileShell from '../components/ProfileShell'
import SectionTitle from '../components/SectionTitle'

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
    <Panel as="form" onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5 p-7">
      <SectionTitle title="Personal details" description="Doctors see these when you book a visit." />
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

export default function PatientProfilePage() {
  const { data: profile, isLoading, error, refetch } = useGetPatientProfileQuery()

  return (
    <div className="mx-auto flex w-full max-w-[77.5rem] flex-col gap-10 px-6 pt-14 pb-24">
      <div className="flex flex-col gap-3">
        <h1 className="animate-rise font-display text-[clamp(2.5rem,6vw,4.5rem)] leading-none font-extrabold tracking-[-0.045em]">
          Your profile<span className="text-ember">.</span>
        </h1>
        <p className="max-w-xl animate-rise text-[1.0625rem] text-stone stagger-1">
          Keep your details up to date so doctors can reach you.
        </p>
      </div>
      {isLoading ? (
        <PageLoader />
      ) : error ? (
        <LoadError error={error} onRetry={refetch} />
      ) : (
        <ProfileShell
          main={<PatientForm profile={profile} />}
          side={
            <>
              <Panel tone="ink" className="flex items-center gap-4 dots p-6">
                <Avatar person={profile} size="lg" tone="bg-ember text-ink" />
                <div className="min-w-0">
                  <p className="truncate text-lg font-bold">{fullName(profile)}</p>
                  <p className="text-sm text-mist">
                    Patient since {formatShortDate(new Date(profile.createdAt))}
                  </p>
                </div>
              </Panel>
              <ChangePasswordCard />
            </>
          }
        />
      )}
    </div>
  )
}
