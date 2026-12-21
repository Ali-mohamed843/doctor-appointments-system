import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router'
import { errorMessage } from '@/lib/api'
import { Alert, Button, MailIcon, TextField } from '@/components/ui'
import { useForgotPasswordMutation } from '../authApi'
import { emailOnlySchema } from '../schemas'
import AuthHeading from '../components/AuthHeading'
import ResultPanel from '../components/ResultPanel'

export default function ForgotPasswordPage() {
  const [requestReset, { isLoading, isSuccess, error }] = useForgotPasswordMutation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(emailOnlySchema), defaultValues: { email: '' } })

  if (isSuccess) {
    return (
      <ResultPanel
        icon={MailIcon}
        title="Check your inbox"
        actions={
          <Button to="/login" size="lg">
            Back to log in
          </Button>
        }
      >
        <p>
          If an account exists for that email, we sent a link to choose a new password. It expires in 1 hour.
        </p>
      </ResultPanel>
    )
  }

  return (
    <form
      onSubmit={handleSubmit(({ email }) => requestReset(email))}
      noValidate
      className="flex flex-col gap-5.5"
    >
      <AuthHeading title="Reset your password">
        Remembered it?{' '}
        <Link to="/login" className="font-bold">
          Log in
        </Link>
      </AuthHeading>
      {error && <Alert tone="error">{errorMessage(error)}</Alert>}
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <Button type="submit" size="lg" block loading={isLoading}>
        Send reset link
      </Button>
    </form>
  )
}
