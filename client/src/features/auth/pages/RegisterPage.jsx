import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useSearchParams } from 'react-router'
import { errorMessage } from '@/lib/api'
import { applyServerErrors } from '@/lib/forms'
import { useToast } from '@/lib/toast'
import { useGetSpecialtiesQuery } from '@/features/specialties/specialtiesApi'
import { Alert, Button, MailIcon, SelectField, StethoscopeIcon, TextField, UserIcon } from '@/components/ui'
import { useRegisterMutation, useResendVerificationMutation } from '../authApi'
import { registerSchema } from '../schemas'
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
              Go to log in
            </Button>
            <Button
              variant="secondary"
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
          <p className="rounded-field bg-amber-100 px-4.5 py-3.5 text-sm font-semibold text-amber-800">
            After you confirm, an admin reviews your profile before patients can book you.
          </p>
        )}
      </ResultPanel>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-3.5">
      <AuthHeading title="Create your account">
        Already have one?{' '}
        <Link to="/login" className="font-bold">
          Log in
        </Link>
      </AuthHeading>

      {error && !error.data?.errors && <Alert tone="error">{errorMessage(error)}</Alert>}

      <div className="grid grid-cols-2 gap-3">
        <RoleCard
          selected={!isDoctor}
          onSelect={() => setValue('role', 'patient')}
          icon={UserIcon}
          title="I'm a patient"
          text="Book appointments"
        />
        <RoleCard
          selected={isDoctor}
          onSelect={() => setValue('role', 'doctor')}
          icon={StethoscopeIcon}
          title="I'm a doctor"
          text="Offer my availability"
        />
      </div>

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

      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />

      {isDoctor && (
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
            placeholder="EG-000000"
            error={errors.licenseNumber?.message}
            {...register('licenseNumber')}
          />
        </div>
      )}

      <div className="flex flex-col gap-2">
        <TextField
          label="Password"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <PasswordStrength value={password} />
      </div>

      <Button type="submit" size="lg" block loading={isLoading}>
        Create {role} account
      </Button>
      <p className="-mt-1.5 text-center text-small text-slate-500">
        By signing up you agree to the Terms and Privacy Policy.
      </p>
    </form>
  )
}
