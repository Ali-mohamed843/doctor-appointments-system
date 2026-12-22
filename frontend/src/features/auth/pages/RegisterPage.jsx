import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useSearchParams } from 'react-router'
import { errorMessage } from '@/lib/api'
import { applyServerErrors } from '@/lib/forms'
import { useToast } from '@/lib/toast'
import { useGetSpecialtiesQuery } from '@/features/specialties/specialtiesApi'
import { Alert, Button, MailIcon, SelectField, TextField } from '@/components/ui'
import { useRegisterMutation, useResendVerificationMutation } from '../authApi'
import { registerSchema } from '../schemas'
import AuthFootnote from '../components/AuthFootnote'
import AuthHeading from '../components/AuthHeading'
import PasswordStrength from '../components/PasswordStrength'
import ResultPanel from '../components/ResultPanel'
import RoleCard from '../components/RoleCard'

export default function RegisterPage() {
  const [searchParams] = useSearchParams()
  const [sentTo, setSentTo] = useState(null)
  const notify = useToast()
  const { data: specialties = [] } = useGetSpecialtiesQuery()
  const [registerAccount, { error, isLoading }] = useRegisterMutation()
  const [resend, { isLoading: resending }] = useResendVerificationMutation()
  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: searchParams.get('role') === 'doctor' ? 'doctor' : 'patient',
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      specialtyId: '',
      licenseNumber: '',
    },
  })

  const role = useWatch({ control, name: 'role' })
  const password = useWatch({ control, name: 'password' })
  const isDoctor = role === 'doctor'

  const onSubmit = async (values) => {
    const body = isDoctor ? values : { ...values, specialtyId: undefined, licenseNumber: undefined }
    const result = await registerAccount(body)
    if (result.error) {
      applyServerErrors(result.error, setError)
      return
    }
    setSentTo({ email: values.email, role: values.role })
  }

  if (sentTo) {
    return (
      <ResultPanel
        icon={MailIcon}
        title="Check your inbox"
        actions={
          <>
            <Button to="/login" size="lg">
              Go to sign in
            </Button>
            <Button
              variant="outline"
              size="lg"
              loading={resending}
              onClick={async () => {
                await resend(sentTo.email)
                notify('We sent the link again.')
              }}
            >
              Resend email
            </Button>
          </>
        }
      >
        <p>
          We sent a confirmation link to <strong className="text-ink">{sentTo.email}</strong>. Click it to
          activate your {sentTo.role} account.
        </p>
        {sentTo.role === 'doctor' && (
          <p className="rounded-[18px] bg-honey px-4.5 py-3.5 text-sm font-semibold text-honey-ink">
            After you confirm, an admin reviews your profile before patients can book you.
          </p>
        )}
      </ResultPanel>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-3.5">
      <AuthHeading title="Create your account" compact />

      {error && !error.data?.errors && <Alert tone="error">{errorMessage(error)}</Alert>}

      <div role="radiogroup" aria-labelledby="role-label">
        <span id="role-label" className="sr-only">
          I am a
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <RoleCard
            selected={!isDoctor}
            onSelect={() => setValue('role', 'patient')}
            title="Patient"
            text="Book visits"
          />
          <RoleCard
            selected={isDoctor}
            onSelect={() => setValue('role', 'doctor')}
            title="Doctor"
            text="Offer my hours"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label="First name"
          size="sm"
          autoComplete="given-name"
          error={errors.firstName?.message}
          {...register('firstName')}
        />
        <TextField
          label="Last name"
          size="sm"
          autoComplete="family-name"
          error={errors.lastName?.message}
          {...register('lastName')}
        />
      </div>

      {isDoctor && (
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label="Specialty"
            size="sm"
            error={errors.specialtyId?.message}
            {...register('specialtyId')}
          >
            <option value="">Choose…</option>
            {specialties.map((specialty) => (
              <option key={specialty.id} value={specialty.id}>
                {specialty.name}
              </option>
            ))}
          </SelectField>
          <TextField
            label="License number"
            size="sm"
            placeholder="EG-000000"
            error={errors.licenseNumber?.message}
            {...register('licenseNumber')}
          />
        </div>
      )}

      <div className="flex flex-col gap-2">
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField
            label="Email"
            type="email"
            size="sm"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <TextField
            label="Password"
            type="password"
            size="sm"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register('password')}
          />
        </div>
        <PasswordStrength value={password} />
      </div>

      <Button type="submit" size="xl" block loading={isLoading}>
        Create {role} account
      </Button>
      <AuthFootnote>
        {isDoctor
          ? "We'll email you a link, then an admin approves your profile."
          : "We'll email you a link to confirm your address."}
      </AuthFootnote>
    </form>
  )
}
