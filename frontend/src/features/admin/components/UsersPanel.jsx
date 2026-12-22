import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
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
  all: {},
  doctor: { role: 'doctor' },
  patient: { role: 'patient' },
  pending: { role: 'doctor', status: 'pending' },
  blocked: { status: 'blocked' },
}

function statusMessage(user, status, t) {
  const active = status === 'active'
  if (user.status === 'pending') {
    return t(active ? 'admin.approvals.approved' : 'admin.approvals.rejected', { name: displayName(user) })
  }
  return active ? t('admin.users.nowActive') : t('admin.users.nowBlocked')
}

export default function UsersPanel({ full = false, counts = {} }) {
  const { t } = useTranslation()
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
    ...FILTERS[filter],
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
      result.error ? errorMessage(result.error) : statusMessage(user, status, t),
      result.error ? 'error' : 'success',
    )
  }

  const confirmDelete = async () => {
    const result = await deleteUser(toDelete.id)
    setToDelete(null)
    notify(
      result.error ? errorMessage(result.error) : t('admin.users.deleted'),
      result.error ? 'error' : 'success',
    )
  }

  return (
    <section
      ref={section}
      id="users"
      aria-label={t('admin.users.title')}
      className="flex min-w-0 scroll-mt-24 flex-col gap-4 lg:scroll-mt-6"
    >
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          variant="compact"
          label={t('admin.users.filter')}
          value={filter}
          onChange={setFilter}
          options={Object.keys(FILTERS)
            .filter((value) => full || value !== 'blocked')
            .map((value) => ({ value, label: t(`admin.users.filters.${value}`), count: counts[value] }))}
        />
        {full && (
          <label className="flex min-h-12 flex-[1_1_15rem] items-center gap-2 rounded-control border border-line bg-paper px-3.5 focus-within:border-ink">
            <SearchIcon size={16} className="text-muted" />
            <span className="sr-only">{t('admin.users.search')}</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('admin.users.placeholder')}
              className="min-w-0 flex-1 bg-transparent text-[0.9375rem] font-medium outline-none placeholder:text-faint"
            />
          </label>
        )}
        {full && (
          <Button
            variant="accent"
            size="lg"
            onClick={() => setDoctorModal({ mode: 'create' })}
            className="ms-auto rounded-control"
          >
            {t('admin.users.addDoctor')}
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
              {t('admin.users.showing', {
                from: firstRow,
                to: firstRow + users.length - 1,
                total: data.total,
              })}
            </p>
            <Pagination
              label={t('admin.users.pages')}
              page={Math.min(page, data.pageCount)}
              pageCount={data.pageCount}
              onChange={goToPage}
            />
          </div>
        </>
      ) : (
        <EmptyState title={t('admin.users.emptyTitle')} description={t('admin.users.emptyText')} />
      )}
      <DoctorFormModal state={doctorModal} onClose={() => setDoctorModal(null)} />
      <Modal
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        title={t('admin.users.deleteTitle')}
        description={
          toDelete && t('admin.users.deleteText', { name: displayName(toDelete), email: toDelete.email })
        }
      >
        <div className="flex justify-end gap-2.5">
          <Button variant="outline" onClick={() => setToDelete(null)}>
            {t('admin.users.keep')}
          </Button>
          <Button variant="danger" loading={deleting} onClick={confirmDelete}>
            {t('admin.users.delete')}
          </Button>
        </div>
      </Modal>
    </section>
  )
}
