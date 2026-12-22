import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useCreateSpecialtyMutation,
  useDeleteSpecialtyMutation,
  useGetSpecialtiesQuery,
  useUpdateSpecialtyMutation,
} from '@/features/specialties/specialtiesApi'
import { specialtyDescription, specialtyName } from '@/i18n'
import { errorMessage } from '@/lib/api'
import { cn } from '@/lib/cn'
import { useToast } from '@/lib/toast'
import {
  Button,
  CheckIcon,
  CloseIcon,
  EditIcon,
  LoadError,
  PageLoader,
  Panel,
  TrashIcon,
} from '@/components/ui'

const INPUT =
  'min-h-11 min-w-0 flex-1 rounded-xl border border-line bg-paper px-3.5 text-[0.9375rem] outline-none placeholder:text-faint focus:border-ink'

function IconButton({ label, tone = 'plain', onClick, disabled, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-[10px] border border-line bg-paper text-ink transition-colors disabled:opacity-50',
        tone === 'danger' ? 'hover:border-rose-700 hover:text-rose-700' : 'hover:border-ink',
      )}
    >
      {children}
    </button>
  )
}

function SpecialtyRow({ specialty, showDescription }) {
  const { t } = useTranslation()
  const label = specialtyName(specialty)
  const notify = useToast()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(specialty.name)
  const [description, setDescription] = useState(specialty.description ?? '')
  const [update, { isLoading: saving }] = useUpdateSpecialtyMutation()
  const [remove, { isLoading: removing }] = useDeleteSpecialtyMutation()

  const save = async () => {
    const result = await update({ id: specialty.id, name, description })
    if (result.error) {
      notify(errorMessage(result.error), 'error')
      return
    }
    setEditing(false)
    notify(t('admin.specialties.updated'))
  }

  const destroy = async () => {
    const result = await remove(specialty.id)
    notify(
      result.error ? errorMessage(result.error) : t('admin.specialties.deleted', { name: label }),
      result.error ? 'error' : 'success',
    )
  }

  if (editing) {
    return (
      <div className="flex flex-col gap-2 rounded-[18px] bg-bone p-2.5">
        <div className="flex items-center gap-2">
          <label className="flex flex-1">
            <span className="sr-only">{t('admin.specialties.name')}</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={INPUT}
              autoFocus
            />
          </label>
          <IconButton
            label={t('admin.specialties.save')}
            onClick={save}
            disabled={saving || name.trim().length < 2}
          >
            <CheckIcon size={16} strokeWidth={2.6} />
          </IconButton>
          <IconButton label={t('admin.specialties.cancelEdit')} onClick={() => setEditing(false)}>
            <CloseIcon size={16} />
          </IconButton>
        </div>
        {showDescription && (
          <label className="flex">
            <span className="sr-only">{t('admin.specialties.text')}</span>
            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder={t('admin.specialties.textPlaceholder')}
              className={INPUT}
            />
          </label>
        )}
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 border-t border-sand px-1 py-3">
      <div className="min-w-0 flex-1">
        <p className="font-display text-xl font-bold">{label}</p>
        {showDescription && specialty.description && (
          <p className="text-sm text-stone">{specialtyDescription(specialty)}</p>
        )}
      </div>
      <span className="rounded-full border border-line px-3 py-1 text-small whitespace-nowrap text-stone">
        {t('admin.specialties.doctors', { count: specialty.doctorCount })}
      </span>
      <IconButton label={t('admin.specialties.edit', { name: label })} onClick={() => setEditing(true)}>
        <EditIcon size={16} />
      </IconButton>
      <IconButton
        label={t('admin.specialties.delete', { name: label })}
        tone="danger"
        onClick={destroy}
        disabled={removing}
      >
        <TrashIcon size={16} />
      </IconButton>
    </div>
  )
}

export default function SpecialtiesPanel({ showDescription = false, className }) {
  const { t } = useTranslation()
  const notify = useToast()
  const [draft, setDraft] = useState('')
  const { data: specialties = [], isLoading, error, refetch } = useGetSpecialtiesQuery()
  const [create, { isLoading: creating }] = useCreateSpecialtyMutation()

  const add = async (event) => {
    event.preventDefault()
    const name = draft.trim()
    if (name.length < 2) return
    const result = await create({ name })
    if (result.error) {
      notify(errorMessage(result.error), 'error')
      return
    }
    setDraft('')
    notify(t('admin.specialties.added', { name }))
  }

  return (
    <Panel id="specialties" className={cn('flex min-w-0 flex-col gap-3 p-6', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-bold">{t('admin.specialties.all')}</h2>
        <span className="text-small text-muted">
          {t('admin.specialties.total', { count: specialties.length })}
        </span>
      </div>
      <form onSubmit={add} className="mb-2 flex gap-2">
        <label className="flex flex-1">
          <span className="sr-only">{t('admin.specialties.newName')}</span>
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={t('admin.specialties.placeholder')}
            className={INPUT}
          />
        </label>
        <Button type="submit" loading={creating} disabled={draft.trim().length < 2}>
          {t('admin.specialties.add')}
        </Button>
      </form>
      {isLoading ? (
        <PageLoader />
      ) : error ? (
        <LoadError error={error} onRetry={refetch} />
      ) : (
        specialties.map((specialty) => (
          <SpecialtyRow key={specialty.id} specialty={specialty} showDescription={showDescription} />
        ))
      )}
    </Panel>
  )
}
