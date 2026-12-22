import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useChangePasswordMutation } from '@/features/auth/authApi'
import { changePasswordSchema } from '@/features/auth/schemas'
import { errorMessage } from '@/lib/api'
import { applyServerErrors } from '@/lib/forms'
import { useToast } from '@/lib/toast'
import { Alert, Button, Panel, TextField } from '@/components/ui'

export default function ChangePasswordCard() {
  const { t } = useTranslation()
  const notify = useToast()
  const [changePassword, { isLoading, error }] = useChangePasswordMutation()
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })

  const onSubmit = async ({ currentPassword, newPassword }) => {
    const result = await changePassword({ currentPassword, newPassword })
    if (result.error) {
      applyServerErrors(result.error, setError)
      return
    }
    reset()
    notify(t('profile.password.updated'))
  }

  return (
    <Panel className="flex flex-col gap-4 p-6">
      <div>
        <h2 className="text-lg font-bold">{t('profile.password.title')}</h2>
        <p className="mt-1 text-sm text-muted">{t('profile.password.description')}</p>
      </div>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-3.5">
        {error && !error.data?.errors && <Alert tone="error">{errorMessage(error)}</Alert>}
        <TextField
          label={t('profile.password.current')}
          type="password"
          autoComplete="current-password"
          error={errors.currentPassword?.message}
          {...register('currentPassword')}
        />
        <TextField
          label={t('profile.password.new')}
          type="password"
          autoComplete="new-password"
          error={errors.newPassword?.message}
          {...register('newPassword')}
        />
        <TextField
          label={t('profile.password.confirm')}
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" variant="secondary" size="lg" loading={isLoading} className="self-start">
          {t('profile.password.submit')}
        </Button>
      </form>
    </Panel>
  )
}
