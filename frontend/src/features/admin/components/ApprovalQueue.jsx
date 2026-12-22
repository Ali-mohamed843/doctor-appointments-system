import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { joinDetails, specialtyName } from '@/i18n'
import { errorMessage } from '@/lib/api'
import { cn } from '@/lib/cn'
import { formatShortDate } from '@/lib/dates'
import { displayName } from '@/lib/people'
import { useToast } from '@/lib/toast'
import { Avatar, Button, LoadError, PageLoader } from '@/components/ui'
import { useGetUsersQuery, useSetUserStatusMutation } from '../adminApi'

export default function ApprovalQueue({ className }) {
  const { t } = useTranslation()
  const notify = useToast()
  const { data, isLoading, error, refetch } = useGetUsersQuery({
    role: 'doctor',
    status: 'pending',
    pageSize: 100,
  })
  const waiting = data?.items ?? []
  const [setStatus, { isLoading: updating, originalArgs }] = useSetUserStatusMutation()

  const decide = async (user, status) => {
    const result = await setStatus({ id: user.id, status })
    const message = t(status === 'active' ? 'admin.approvals.approved' : 'admin.approvals.rejected', {
      name: displayName(user),
    })
    notify(result.error ? errorMessage(result.error) : message, result.error ? 'error' : 'success')
  }

  return (
    <section aria-labelledby="approvals" className={cn('flex min-w-0 flex-col gap-3', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="approvals" className="text-xl font-bold">
          {t('admin.approvals.title')}
        </h2>
        <Link to="/admin/users" className="text-sm font-semibold underline underline-offset-4">
          {t('admin.approvals.allUsers')}
        </Link>
      </div>
      {isLoading ? (
        <PageLoader />
      ) : error ? (
        <LoadError error={error} onRetry={refetch} />
      ) : waiting.length ? (
        waiting.map((user) => {
          const busy = updating && originalArgs?.id === user.id
          return (
            <article
              key={user.id}
              className="flex animate-slide flex-wrap items-center gap-3 rounded-[22px] border border-line bg-paper p-4"
            >
              <Avatar person={user} size="sm" tone="bg-honey text-honey-ink" className="size-11" />
              <div className="min-w-0 flex-[1_1_10rem]">
                <p className="truncate font-bold">{displayName(user)}</p>
                <p className="truncate text-small text-muted rtl:whitespace-normal">
                  {joinDetails([
                    specialtyName(user.detail),
                    t('admin.approvals.joined', { date: formatShortDate(new Date(user.createdAt)) }),
                  ])}
                </p>
              </div>
              <div className="flex gap-2">
                <Button disabled={busy} onClick={() => decide(user, 'active')}>
                  {t('admin.approvals.approve')}
                </Button>
                <Button variant="outline" disabled={busy} onClick={() => decide(user, 'blocked')}>
                  {t('admin.approvals.reject')}
                </Button>
              </div>
            </article>
          )
        })
      ) : (
        <div className="animate-slide rounded-[22px] bg-ember p-5 font-bold">
          {t('admin.approvals.clear')}
        </div>
      )}
    </section>
  )
}
