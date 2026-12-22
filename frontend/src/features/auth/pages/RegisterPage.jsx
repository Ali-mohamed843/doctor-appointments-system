import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useSearchParams } from 'react-router'
import { specialtyName } from '@/i18n'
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
  const { t } = useTranslation()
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
        title={t('auth.inbox')}
        actions={
          <>
            <Button to="/login" size="lg">
              {t('auth.register.goToSignIn')}
            </Button>
            <Button
              variant="outline"
              size="lg"
              loading={resending}
              onClick={async () => {
                await resend(sentTo.email)
                notify(t('auth.register.resent'))
              }}
            >
              {t('auth.register.resend')}
            </Button>
          </>
        }
      >
        <p>
          <Trans
            i18nKey={sentTo.role === 'doctor' ? 'auth.register.sentDoctor' : 'auth.register.sentPatient'}
            values={{ email: sentTo.email }}
            components={{ strong: <strong dir="ltr" className="text-ink" /> }}
          />
        </p>
        {sentTo.role === 'doctor' && (
          <p className="rounded-[18px] bg-honey px-4.5 py-3.5 text-sm font-semibold text-honey-ink">
            {t('auth.register.review')}
          </p>
        )}
      </ResultPanel>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-3.5 short:gap-2.5">
      <AuthHeading title={t('auth.register.title')} compact />

      {error && !error.data?.errors && <Alert tone="error">{errorMessage(error)}</Alert>}

      <div role="radiogroup" aria-labelledby="role-label">
        <span id="role-label" className="sr-only">
          {t('auth.register.role')}
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          <RoleCard
            selected={!isDoctor}
            onSelect={() => setValue('role', 'patient')}
            title={t('common.roles.patient')}
          />
          <RoleCard
            selected={isDoctor}
            onSelect={() => setValue('role', 'doctor')}
            title={t('common.roles.doctor')}
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <TextField
          label={t('auth.fields.firstName')}
          size="sm"
          autoComplete="given-name"
          error={errors.firstName?.message}
          {...register('firstName')}
        />
        <TextField
          label={t('auth.fields.lastName')}
          size="sm"
          autoComplete="family-name"
          error={errors.lastName?.message}
          {...register('lastName')}
        />
      </div>

      {isDoctor && (
        <div className="grid gap-3 sm:grid-cols-2">
          <SelectField
            label={t('auth.fields.specialty')}
            size="sm"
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
            size="sm"
            dir="ltr"
            placeholder="EG-000000"
            error={errors.licenseNumber?.message}
            {...register('licenseNumber')}
          />
        </div>
      )}

      <TextField
        label={t('auth.fields.email')}
        type="email"
        size="sm"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <div className="flex flex-col gap-2 short:gap-1.5">
        <TextField
          label={t('auth.fields.password')}
          type="password"
          size="sm"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <PasswordStrength value={password} />
      </div>

      <Button type="submit" size="xl" block loading={isLoading} className="short:min-h-12">
        {isDoctor ? t('auth.register.createDoctor') : t('auth.register.createPatient')}
      </Button>
      <AuthFootnote>{isDoctor ? t('auth.register.noteDoctor') : t('auth.register.notePatient')}</AuthFootnote>
    </form>
  )
}
