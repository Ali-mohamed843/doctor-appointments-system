import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useGetSpecialtiesQuery } from '@/features/specialties/specialtiesApi'
import { formatNumber, specialtyName } from '@/i18n'
import { errorMessage } from '@/lib/api'
import { applyServerErrors } from '@/lib/forms'
import { doctorName } from '@/lib/people'
import { useToast } from '@/lib/toast'
import {
  Alert,
  Avatar,
  Badge,
  Button,
  LoadError,
  PageHeader,
  PageLoader,
  Panel,
  SelectField,
  TextAreaField,
  TextField,
  UserStatusBadge,
} from '@/components/ui'
import { useGetDoctorProfileQuery, useUpdateDoctorProfileMutation } from '../profileApi'
import { doctorProfileSchema } from '../schemas'
import ChangePasswordCard from '../components/ChangePasswordCard'
import ProfileShell from '../components/ProfileShell'
import SectionTitle from '../components/SectionTitle'

function DoctorForm({ profile, specialties }) {
  const { t } = useTranslation()
  const notify = useToast()
  const [save, { isLoading, error }] = useUpdateDoctorProfileMutation()
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(doctorProfileSchema),
    defaultValues: {
      firstName: profile.firstName,
      lastName: profile.lastName,
      phone: profile.phone ?? '',
      specialtyId: profile.specialtyId,
      experienceYears: profile.experienceYears,
      fee: profile.fee,
      clinicName: profile.clinicName,
      location: profile.location,
      bio: profile.bio,
    },
  })

  const onSubmit = async (values) => {
    const result = await save(values)
    if (result.error) {
      applyServerErrors(result.error, setError)
      return
    }
    reset(values)
    notify(t('profile.saved'))
  }

  return (
    <Panel as="form" onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5 p-7">
      {error && !error.data?.errors && <Alert tone="error">{errorMessage(error)}</Alert>}
      <SectionTitle title={t('profile.doctor.contact')} description={t('profile.doctor.contactHint')} />
      <div className="grid gap-3.5 sm:grid-cols-2">
        <TextField
          label={t('auth.fields.firstName')}
          error={errors.firstName?.message}
          {...register('firstName')}
        />
        <TextField
          label={t('auth.fields.lastName')}
          error={errors.lastName?.message}
          {...register('lastName')}
        />
        <TextField label={t('auth.fields.email')} type="email" value={profile.email} disabled />
        <TextField
          label={t('profile.fields.phone')}
          type="tel"
          optional
          error={errors.phone?.message}
          {...register('phone')}
        />
      </div>

      <div className="mt-3">
        <SectionTitle title={t('profile.doctor.practice')} description={t('profile.doctor.practiceHint')} />
      </div>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <SelectField
          label={t('auth.fields.specialty')}
          error={errors.specialtyId?.message}
          {...register('specialtyId')}
        >
          {specialties.map((specialty) => (
            <option key={specialty.id} value={specialty.id}>
              {specialtyName(specialty)}
            </option>
          ))}
        </SelectField>
        <TextField label={t('auth.fields.license')} dir="ltr" value={profile.licenseNumber} disabled />
        <TextField
          label={t('profile.fields.years')}
          type="number"
          min="0"
          error={errors.experienceYears?.message}
          {...register('experienceYears', { valueAsNumber: true })}
        />
        <TextField
          label={t('profile.fields.fee')}
          type="number"
          min="0"
          error={errors.fee?.message}
          {...register('fee', { valueAsNumber: true })}
        />
        <TextField
          label={t('profile.fields.clinic')}
          optional
          error={errors.clinicName?.message}
          {...register('clinicName')}
        />
        <TextField
          label={t('profile.fields.location')}
          optional
          placeholder={t('profile.fields.locationExample')}
          error={errors.location?.message}
          {...register('location')}
        />
      </div>
      <TextAreaField
        label={t('profile.fields.bio')}
        rows={4}
        hint={t('profile.fields.bioHint')}
        error={errors.bio?.message}
        {...register('bio')}
      />
      <Button
        type="submit"
        variant="accent"
        size="lg"
        loading={isLoading}
        disabled={!isDirty}
        className="self-start"
      >
        {t('common.actions.saveChanges')}
      </Button>
    </Panel>
  )
}

export default function DoctorProfilePage() {
  const { t } = useTranslation()
  const { data: profile, isLoading, error, refetch } = useGetDoctorProfileQuery()
  const specialtiesQuery = useGetSpecialtiesQuery()

  return (
    <>
      <PageHeader
        eyebrow={t('profile.doctor.eyebrow')}
        title={t('profile.doctor.title')}
        description={t('profile.doctor.description')}
      />
      {isLoading || specialtiesQuery.isLoading ? (
        <PageLoader />
      ) : error ? (
        <LoadError error={error} onRetry={refetch} />
      ) : (
        <ProfileShell
          main={<DoctorForm profile={profile} specialties={specialtiesQuery.data ?? []} />}
          side={
            <>
              <Panel tone="ink" className="flex flex-col gap-5 dots p-6">
                <div className="flex items-center gap-4">
                  <Avatar person={profile} size="lg" tone="bg-ember-soft text-ember-ink" />
                  <div className="min-w-0">
                    <p className="truncate text-lg font-bold">{doctorName(profile)}</p>
                    <p className="text-sm text-mist">{specialtyName(profile.specialty)}</p>
                  </div>
                </div>
                <dl className="grid grid-cols-3 gap-3 border-t border-bone/15 pt-4">
                  <div>
                    <dt className="text-small text-mist">{t('profile.doctor.experience')}</dt>
                    <dd className="font-display text-2xl font-bold whitespace-nowrap rtl:text-xl">
                      {t('profile.doctor.years', { count: profile.experienceYears })}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-small text-mist">{t('profile.doctor.fee')}</dt>
                    <dd className="font-display text-2xl font-bold whitespace-nowrap rtl:text-xl">
                      {t('common.price', { amount: formatNumber(profile.fee) })}
                    </dd>
                  </div>
                </dl>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-mist">{t('profile.doctor.status')}</span>
                  {profile.status === 'active' ? (
                    <Badge className="bg-bone text-ink">{t('common.userStatus.active')}</Badge>
                  ) : (
                    <UserStatusBadge status={profile.status} />
                  )}
                </div>
                {profile.status === 'pending' && (
                  <Alert tone="warning">{t('profile.doctor.reviewing')}</Alert>
                )}
              </Panel>
              <ChangePasswordCard />
            </>
          }
        />
      )}
    </>
  )
}
