import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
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
            Back to sign in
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
      className="flex flex-col gap-6"
    >
      <AuthHeading title="Reset your password">
        Enter the email you signed up with and we&apos;ll send you a link to choose a new one.
      </AuthHeading>
      {error && <Alert tone="error">{errorMessage(error)}</Alert>}
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register('email')}
      />
      <Button type="submit" size="xl" block loading={isLoading}>
        Send reset link
      </Button>
    </form>
  )
}
