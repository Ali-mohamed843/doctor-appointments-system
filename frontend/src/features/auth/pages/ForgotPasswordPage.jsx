import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router'
import { errorMessage } from '@/lib/api'
import { Alert, ArrowLeftIcon, Button, MailIcon, TextField } from '@/components/ui'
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
      <Link
        to="/login"
        className="-ml-1 flex min-h-11 items-center gap-2 self-start rounded-full px-1 text-[0.9375rem] font-semibold text-stone hover:text-ink"
      >
        <ArrowLeftIcon size={18} />
        Back to sign in
      </Link>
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
