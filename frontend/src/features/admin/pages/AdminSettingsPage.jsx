import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import ChangePasswordCard from '@/features/profile/components/ChangePasswordCard'
import { useGetSettingsQuery } from '@/features/profile/profileApi'
import { errorMessage } from '@/lib/api'
import { applyServerErrors } from '@/lib/forms'
import { SLOT_LENGTHS } from '@/lib/schedule'
import { useToast } from '@/lib/toast'
import {
  Alert,
  Button,
  LoadError,
  PageHeader,
  PageLoader,
  Panel,
  SelectField,
  TextField,
} from '@/components/ui'
import { useSaveSettingsMutation } from '../adminApi'

const settingsSchema = z.object({
  cancellationWindowHours: z
    .number({ error: 'validation.number' })
    .int('validation.hours')
    .min(0, 'validation.hours')
    .max(168, 'validation.hours'),
  bookingWindowDays: z
    .number({ error: 'validation.number' })
    .int('validation.days')
    .min(1, 'validation.days')
    .max(180, 'validation.days'),
  defaultSlotMinutes: z.number().refine((value) => SLOT_LENGTHS.includes(value), 'validation.visitLength'),
})

function SettingsForm({ settings }) {
  const { t } = useTranslation()
  const notify = useToast()
  const [save, { isLoading, error }] = useSaveSettingsMutation()
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm({ resolver: zodResolver(settingsSchema), defaultValues: settings })

  const onSubmit = async (values) => {
    const result = await save(values)
    if (result.error) {
      applyServerErrors(result.error, setError)
      return
    }
    reset(result.data)
    notify(t('admin.settings.saved'))
  }

  return (
    <Panel
      as="form"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex max-w-2xl animate-rise flex-col gap-5 p-7"
    >
      {error && !error.data?.errors && <Alert tone="error">{errorMessage(error)}</Alert>}
      <TextField
        label={t('admin.settings.cancellation')}
        type="number"
        min="0"
        hint={t('admin.settings.cancellationHint')}
        error={errors.cancellationWindowHours?.message}
        {...register('cancellationWindowHours', { valueAsNumber: true })}
      />
      <TextField
        label={t('admin.settings.window')}
        type="number"
        min="1"
        hint={t('admin.settings.windowHint')}
        error={errors.bookingWindowDays?.message}
        {...register('bookingWindowDays', { valueAsNumber: true })}
      />
      <SelectField
        label={t('admin.settings.length')}
        error={errors.defaultSlotMinutes?.message}
        {...register('defaultSlotMinutes', { valueAsNumber: true })}
      >
        {SLOT_LENGTHS.map((minutes) => (
          <option key={minutes} value={minutes}>
            {t('admin.settings.minutes', { count: minutes })}
          </option>
        ))}
      </SelectField>
      <Button
        type="submit"
        variant="accent"
        size="xl"
        loading={isLoading}
        disabled={!isDirty}
        className="self-start"
      >
        {t('admin.settings.save')}
      </Button>
    </Panel>
  )
}

export default function AdminSettingsPage() {
  const { t } = useTranslation()
  const { data, isLoading, error, refetch } = useGetSettingsQuery()

  return (
    <>
      <PageHeader
        eyebrow={t('admin.eyebrow')}
        title={t('admin.settings.title')}
        description={t('admin.settings.description')}
      />
      {isLoading ? (
        <PageLoader />
      ) : error ? (
        <LoadError error={error} onRetry={refetch} />
      ) : (
        <SettingsForm settings={data} />
      )}
      <div className="mt-6 max-w-2xl">
        <ChangePasswordCard />
      </div>
    </>
  )
}
