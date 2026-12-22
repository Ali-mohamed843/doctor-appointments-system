import { useRef, useState } from 'react'
import { errorMessage } from '@/lib/api'
import { cn } from '@/lib/cn'
import { useDebouncedValue } from '@/lib/hooks'
import { displayName } from '@/lib/people'
import { useToast } from '@/lib/toast'
import {
  Button,
  EmptyState,
  LoadError,
  Modal,
  PageLoader,
  Pagination,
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
  pending: { label: 'Waiting', params: { role: 'doctor', status: 'pending' } },
  blocked: { label: 'Blocked', params: { status: 'blocked' } },
}

const STATUS_MESSAGES = { active: 'Account is active.', blocked: 'Account blocked.' }

function statusMessage(user, status) {
  if (user.status === 'pending') {
    return `${displayName(user)} ${status === 'active' ? 'approved' : 'rejected'}.`
  }
  return STATUS_MESSAGES[status]
}

export default function UsersPanel({ full = false, counts = {} }) {
  const notify = useToast()
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [paging, setPaging] = useState({ key: '', page: 1 })
  const [doctorModal, setDoctorModal] = useState(null)
  const [toDelete, setToDelete] = useState(null)
  const section = useRef(null)
  const q = useDebouncedValue(query.trim())
  const listKey = `${filter}:${q}`
  const page = paging.key === listKey ? paging.page : 1
  if (paging.key !== listKey) setPaging({ key: listKey, page: 1 })

  const { data, isLoading, isFetching, error, refetch } = useGetUsersQuery({
    ...FILTERS[filter].params,
    ...(q && { q }),
    page,
  })
  const users = data?.items ?? []
  const firstRow = data ? (data.page - 1) * data.pageSize + 1 : 0
  const [setStatus, { isLoading: updating, originalArgs }] = useSetUserStatusMutation()
  const [deleteUser, { isLoading: deleting }] = useDeleteUserMutation()

  const goToPage = (next) => {
    setPaging({ key: listKey, page: next })
    section.current?.scrollIntoView({ block: 'start' })
  }

  const changeStatus = async (user, status) => {
    const result = await setStatus({ id: user.id, status })
    notify(
      result.error ? errorMessage(result.error) : statusMessage(user, status),
      result.error ? 'error' : 'success',
    )
  }

  const confirmDelete = async () => {
    const result = await deleteUser(toDelete.id)
    setToDelete(null)
    notify(result.error ? errorMessage(result.error) : 'User deleted.', result.error ? 'error' : 'success')
  }

  return (
    <section
      ref={section}
      id="users"
      aria-label="Users"
      className="flex min-w-0 scroll-mt-24 flex-col gap-4 lg:scroll-mt-6"
    >
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          variant="compact"
          label="Filter users"
          value={filter}
          onChange={setFilter}
          options={Object.entries(FILTERS)
            .filter(([value]) => full || value !== 'blocked')
            .map(([value, option]) => ({ value, label: option.label, count: counts[value] }))}
        />
        {full && (
          <label className="flex min-h-12 flex-[1_1_15rem] items-center gap-2 rounded-control border border-line bg-paper px-3.5 focus-within:border-ink">
            <SearchIcon size={16} className="text-muted" />
            <span className="sr-only">Search users</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name or email"
              className="min-w-0 flex-1 bg-transparent text-[0.9375rem] font-medium outline-none placeholder:text-faint"
            />
          </label>
        )}
        {full && (
          <Button
            variant="accent"
            size="lg"
            onClick={() => setDoctorModal({ mode: 'create' })}
            className="ml-auto rounded-control"
          >
            + Add doctor
          </Button>
        )}
      </div>
      {isLoading ? (
        <PageLoader />
      ) : error ? (
        <LoadError error={error} onRetry={refetch} />
      ) : users.length ? (
        <>
          <div aria-busy={isFetching} className={cn('transition-opacity', isFetching && 'opacity-60')}>
            <UsersTable
              users={users}
              busyId={updating ? originalArgs?.id : null}
              onStatus={changeStatus}
              onEdit={full ? (user) => setDoctorModal({ mode: 'edit', id: user.id }) : undefined}
              onDelete={full ? setToDelete : undefined}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted" aria-live="polite">
              Showing {firstRow}–{firstRow + users.length - 1} of {data.total}
            </p>
            <Pagination
              label="Users pages"
              page={Math.min(page, data.pageCount)}
              pageCount={data.pageCount}
              onChange={goToPage}
            />
          </div>
        </>
      ) : (
        <EmptyState title="No users here" description="Try another filter or search." />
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
          <Button variant="outline" onClick={() => setToDelete(null)}>
            Keep user
          </Button>
          <Button variant="danger" loading={deleting} onClick={confirmDelete}>
            Delete user
          </Button>
        </div>
      </Modal>
    </section>
  )
}
