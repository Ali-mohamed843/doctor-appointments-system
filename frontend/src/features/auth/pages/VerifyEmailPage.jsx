import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useSearchParams } from 'react-router'
import { errorMessage } from '@/lib/api'
import { AlertIcon, Button, CheckIcon, PageLoader, TextField } from '@/components/ui'
import { useResendVerificationMutation, useVerifyEmailMutation } from '../authApi'
import { emailOnlySchema } from '../schemas'
import ResultPanel from '../components/ResultPanel'

function ResendForm() {
  const [resend, { isLoading, isSuccess }] = useResendVerificationMutation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(emailOnlySchema), defaultValues: { email: '' } })

  if (isSuccess)
    return (
      <p className="font-semibold text-brand-700">
        If that account needs confirming, a new link is on its way.
      </p>
    )

  return (
    <form
      onSubmit={handleSubmit(({ email }) => resend(email))}
      noValidate
      className="flex w-full flex-col gap-3 text-left"
    >
      <TextField label="Email" type="email" error={errors.email?.message} {...register('email')} />
      <Button type="submit" loading={isLoading}>
        Send a new link
      </Button>
    </form>
  )
}

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const [verify, { data, error, isSuccess, isError }] = useVerifyEmailMutation()
  const started = useRef(false)

  useEffect(() => {
    if (!token || started.current) return
    started.current = true
    verify(token)
  }, [token, verify])

  if (token && !isSuccess && !isError) return <PageLoader label="Confirming your email" />

  if (isSuccess) {
    const pendingDoctor = data.role === 'doctor' && data.status === 'pending'
    return (
      <ResultPanel
        icon={CheckIcon}
        title="Email confirmed"
        actions={
          <Button to="/login" size="lg">
            Log in
          </Button>
        }
      >
        <p>
          {pendingDoctor
            ? 'Thanks! An admin will review your profile. You can log in now to set up your availability.'
            : 'Your account is active. Log in to start booking.'}
        </p>
      </ResultPanel>
    )
  }

  return (
    <ResultPanel icon={AlertIcon} tone="rose" title="Link not valid">
      <p>{token ? errorMessage(error) : 'This page needs the link from your confirmation email.'}</p>
      <ResendForm />
    </ResultPanel>
  )
}
