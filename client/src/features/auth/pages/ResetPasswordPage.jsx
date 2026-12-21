import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useSearchParams } from 'react-router'
import { errorMessage } from '@/lib/api'
import { applyServerErrors } from '@/lib/forms'
import { Alert, Button, CheckIcon, TextField } from '@/components/ui'
import { useResetPasswordMutation } from '../authApi'
import { resetPasswordSchema } from '../schemas'
import AuthHeading from '../components/AuthHeading'
import PasswordStrength from '../components/PasswordStrength'
import ResultPanel from '../components/ResultPanel'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const [resetPassword, { isLoading, isSuccess, error }] = useResetPasswordMutation()
  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', confirmPassword: '' },
  })

  const password = useWatch({ control, name: 'password' })

  const onSubmit = async ({ password }) => {
    const result = await resetPassword({ token, password })
    if (result.error) applyServerErrors(result.error, setError)
  }

  if (isSuccess) {
    return (
      <ResultPanel
        icon={CheckIcon}
        title="Password saved"
        actions={
          <Button to="/login" size="lg">
            Log in
          </Button>
        }
      >
        <p>You can now log in with your new password.</p>
      </ResultPanel>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5.5">
      <AuthHeading title="Choose a new password" />
      {!token && <Alert tone="error">This page needs the link from your email.</Alert>}
      {error && !error.data?.errors && <Alert tone="error">{errorMessage(error)}</Alert>}
      <div className="flex flex-col gap-2.5">
        <TextField
          label="New password"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <PasswordStrength value={password} />
      </div>
      <TextField
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />
      <Button type="submit" size="lg" block loading={isLoading} disabled={!token}>
        Save password
      </Button>
    </form>
  )
}
