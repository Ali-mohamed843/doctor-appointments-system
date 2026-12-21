import { useState } from 'react'
import {
  useCreateSpecialtyMutation,
  useDeleteSpecialtyMutation,
  useGetSpecialtiesQuery,
  useUpdateSpecialtyMutation,
} from '@/features/specialties/specialtiesApi'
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
  'min-h-11 min-w-0 flex-1 rounded-control border border-slate-300 px-3.5 text-sm outline-none focus:border-brand-700 focus:ring-4 focus:ring-brand-100'

function IconButton({ label, tone = 'plain', onClick, disabled, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-[10px] border disabled:opacity-50',
        tone === 'danger'
          ? 'border-rose-200 bg-rose-50 text-rose-700'
          : 'border-slate-200 bg-white text-slate-600',
      )}
    >
      {children}
    </button>
  )
}

function SpecialtyRow({ specialty, showDescription }) {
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
    notify('Specialty updated.')
  }

  const destroy = async () => {
    const result = await remove(specialty.id)
    notify(
      result.error ? errorMessage(result.error) : `${specialty.name} deleted.`,
      result.error ? 'error' : 'success',
    )
  }

  if (editing) {
    return (
      <div className="flex flex-col gap-2 rounded-field bg-slate-50 p-2.5">
        <div className="flex items-center gap-2">
          <label className="flex flex-1">
            <span className="sr-only">Specialty name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={INPUT}
              autoFocus
            />
          </label>
          <IconButton label="Save" onClick={save} disabled={saving || name.trim().length < 2}>
            <CheckIcon size={16} strokeWidth={2.6} />
          </IconButton>
          <IconButton label="Cancel editing" onClick={() => setEditing(false)}>
            <CloseIcon size={16} />
          </IconButton>
        </div>
        {showDescription && (
          <label className="flex">
            <span className="sr-only">Description</span>
            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Short description"
              className={INPUT}
            />
          </label>
        )}
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3 rounded-field bg-slate-50 px-3 py-2.5">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold">{specialty.name}</p>
        {showDescription && specialty.description && (
          <p className="text-small text-slate-500">{specialty.description}</p>
        )}
      </div>
      <span className="text-small text-slate-500">
        {specialty.doctorCount} {specialty.doctorCount === 1 ? 'doctor' : 'doctors'}
      </span>
      <IconButton label={`Edit ${specialty.name}`} onClick={() => setEditing(true)}>
        <EditIcon size={16} />
      </IconButton>
      <IconButton label={`Delete ${specialty.name}`} tone="danger" onClick={destroy} disabled={removing}>
        <TrashIcon size={16} />
      </IconButton>
    </div>
  )
}

export default function SpecialtiesPanel({ showDescription = false, className }) {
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
    notify(`${name} added.`)
  }

  return (
    <Panel id="specialties" className={cn('flex min-w-0 flex-col gap-3 p-5.5', className)}>
      <h2 className="mb-1 text-[1.1875rem] font-bold">Specialties</h2>
      <form onSubmit={add} className="flex gap-2">
        <label className="flex flex-1">
          <span className="sr-only">New specialty name</span>
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Add a specialty"
            className={INPUT}
          />
        </label>
        <Button type="submit" loading={creating} disabled={draft.trim().length < 2}>
          Add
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
