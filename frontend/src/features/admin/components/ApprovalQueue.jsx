import { Link } from 'react-router'
import { errorMessage } from '@/lib/api'
import { cn } from '@/lib/cn'
import { formatShortDate } from '@/lib/dates'
import { displayName } from '@/lib/people'
import { useToast } from '@/lib/toast'
import { Avatar, Button, LoadError, PageLoader } from '@/components/ui'
import { useGetUsersQuery, useSetUserStatusMutation } from '../adminApi'

export default function ApprovalQueue({ className }) {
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
    const message = `${displayName(user)} ${status === 'active' ? 'approved' : 'rejected'}.`
    notify(result.error ? errorMessage(result.error) : message, result.error ? 'error' : 'success')
  }

  return (
    <section aria-labelledby="approvals" className={cn('flex min-w-0 flex-col gap-3', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="approvals" className="text-xl font-bold">
          Waiting for approval
        </h2>
        <Link to="/admin/users" className="text-sm font-semibold underline underline-offset-4">
          All users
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
                <p className="truncate text-small text-muted">
                  {[user.detail, `joined ${formatShortDate(new Date(user.createdAt))}`]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
              <div className="flex gap-2">
                <Button disabled={busy} onClick={() => decide(user, 'active')}>
                  Approve
                </Button>
                <Button variant="outline" disabled={busy} onClick={() => decide(user, 'blocked')}>
                  Reject
                </Button>
              </div>
            </article>
          )
        })
      ) : (
        <div className="animate-slide rounded-[22px] bg-ember p-5 font-bold">
          Queue is clear. Approved doctors can now take bookings.
        </div>
      )}
    </section>
  )
}
