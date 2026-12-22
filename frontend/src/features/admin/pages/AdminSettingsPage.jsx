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
    .number({ error: 'Enter a number' })
    .int()
    .min(0)
    .max(168, 'Use 168 hours or less'),
  bookingWindowDays: z.number({ error: 'Enter a number' }).int().min(1).max(180, 'Use 180 days or less'),
  defaultSlotMinutes: z.number().refine((value) => SLOT_LENGTHS.includes(value), 'Choose a visit length'),
})

function SettingsForm({ settings }) {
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
    notify('Settings saved.')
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
        label="Cancellation window (hours)"
        type="number"
        min="0"
        hint="Patients can cancel or reschedule until this many hours before a visit."
        error={errors.cancellationWindowHours?.message}
        {...register('cancellationWindowHours', { valueAsNumber: true })}
      />
      <TextField
        label="Booking window (days)"
        type="number"
        min="1"
        hint="How far ahead patients can book."
        error={errors.bookingWindowDays?.message}
        {...register('bookingWindowDays', { valueAsNumber: true })}
      />
      <SelectField
        label="Default visit length for new doctors"
        error={errors.defaultSlotMinutes?.message}
        {...register('defaultSlotMinutes', { valueAsNumber: true })}
      >
        {SLOT_LENGTHS.map((minutes) => (
          <option key={minutes} value={minutes}>
            {minutes} minutes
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
        Save settings
      </Button>
    </Panel>
  )
}

export default function AdminSettingsPage() {
  const { data, isLoading, error, refetch } = useGetSettingsQuery()

  return (
    <>
      <PageHeader eyebrow="Admin" title="Settings" description="Rules that apply to every booking." />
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
