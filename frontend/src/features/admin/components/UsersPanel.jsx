import { useState } from 'react'
import { errorMessage } from '@/lib/api'
import { useDebouncedValue } from '@/lib/hooks'
import { displayName } from '@/lib/people'
import { useToast } from '@/lib/toast'
import {
  Button,
  EmptyState,
  LoadError,
  Modal,
  PageLoader,
  Panel,
  PlusIcon,
  SearchIcon,
  Segmented,
} from '@/components/ui'
import { useDeleteUserMutation, useGetUsersQuery, useSetUserStatusMutation } from '../adminApi'
import DoctorFormModal from './DoctorFormModal'
import UsersTable from './UsersTable'

const FILTERS = {
  all: { label: 'All', params: {} },
  doctor: { label: 'Doctors', params: { role: 'doctor' } },
  patient: { label: 'Patients', params: { role: 'patient' } },
  pending: { label: 'Pending', params: { role: 'doctor', status: 'pending' } },
  blocked: { label: 'Blocked', params: { status: 'blocked' } },
}

const STATUS_MESSAGES = { active: 'Account is active.', blocked: 'Account blocked.' }

export default function UsersPanel({ full = false }) {
  const notify = useToast()
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [doctorModal, setDoctorModal] = useState(null)
  const [toDelete, setToDelete] = useState(null)
  const q = useDebouncedValue(query.trim())

  const {
    data: users = [],
    isLoading,
    error,
    refetch,
  } = useGetUsersQuery({ ...FILTERS[filter].params, ...(q && { q }) })
  const [setStatus, { isLoading: updating, originalArgs }] = useSetUserStatusMutation()
  const [deleteUser, { isLoading: deleting }] = useDeleteUserMutation()

  const changeStatus = async (user, status) => {
    const result = await setStatus({ id: user.id, status })
    const message = user.status === 'pending' ? `${displayName(user)} approved.` : STATUS_MESSAGES[status]
    notify(result.error ? errorMessage(result.error) : message, result.error ? 'error' : 'success')
  }

  const confirmDelete = async () => {
    const result = await deleteUser(toDelete.id)
    setToDelete(null)
    notify(result.error ? errorMessage(result.error) : 'User deleted.', result.error ? 'error' : 'success')
  }

  return (
    <Panel id="users" className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-5">
        <h2 className="text-[1.1875rem] font-bold">All users</h2>
        <div className="flex flex-wrap items-center gap-2">
          {full && (
            <label className="flex min-h-10 items-center gap-2 rounded-[10px] border border-slate-200 px-3 focus-within:border-brand-700">
              <SearchIcon size={16} className="text-slate-500" />
              <span className="sr-only">Search users</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search name or email"
                className="w-44 bg-transparent text-sm outline-none"
              />
            </label>
          )}
          <Segmented
            variant="chips"
            label="Filter users"
            value={filter}
            onChange={setFilter}
            options={Object.entries(FILTERS)
              .filter(([value]) => full || value !== 'blocked')
              .map(([value, option]) => ({ value, label: option.label }))}
          />
          {full && (
            <Button size="sm" onClick={() => setDoctorModal({ mode: 'create' })} className="min-h-10">
              <PlusIcon size={16} strokeWidth={2.6} />
              Add doctor
            </Button>
          )}
        </div>
      </div>
      {isLoading ? (
        <PageLoader />
      ) : error ? (
        <div className="p-6">
          <LoadError error={error} onRetry={refetch} />
        </div>
      ) : users.length ? (
        <UsersTable
          users={users}
          busyId={updating ? originalArgs?.id : null}
          onStatus={changeStatus}
          onEdit={full ? (user) => setDoctorModal({ mode: 'edit', id: user.id }) : undefined}
          onDelete={full ? setToDelete : undefined}
        />
      ) : (
        <EmptyState title="No users here" className="m-6" />
      )}

      <DoctorFormModal state={doctorModal} onClose={() => setDoctorModal(null)} />
      <Modal
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        title="Delete this user?"
        description={
          toDelete && `${displayName(toDelete)} (${toDelete.email}) will be removed. This cannot be undone.`
        }
      >
        <div className="flex justify-end gap-2.5">
          <Button variant="secondary" onClick={() => setToDelete(null)}>
            Keep user
          </Button>
          <Button variant="danger" loading={deleting} onClick={confirmDelete}>
            Delete user
          </Button>
        </div>
      </Modal>
    </Panel>
  )
}
