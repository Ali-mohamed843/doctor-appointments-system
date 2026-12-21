import { formatShortDate } from '@/lib/dates'
import { displayName } from '@/lib/people'
import { Avatar, UserStatusBadge } from '@/components/ui'
import UserActions from './UserActions'

const HEAD =
  'bg-slate-50 px-4 py-3 text-xs font-bold tracking-[0.06em] text-slate-500 uppercase border-b border-slate-200'
const CELL = 'border-b border-slate-100 px-4 py-3.5'

export default function UsersTable({ users, busyId, onStatus, onEdit, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[36rem] border-separate border-spacing-0 text-sm">
        <thead>
          <tr>
            <th scope="col" className={`${HEAD} pl-6 text-left`}>
              User
            </th>
            <th scope="col" className={`${HEAD} text-left`}>
              Role
            </th>
            <th scope="col" className={`${HEAD} hidden text-left xl:table-cell`}>
              Joined
            </th>
            <th scope="col" className={`${HEAD} text-left`}>
              Status
            </th>
            <th scope="col" className={`${HEAD} pr-6 text-right`}>
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="[&_tr:hover_td]:bg-slate-50 [&_tr:hover_th]:bg-slate-50 [&_tr:last-child>*]:border-0">
          {users.map((user) => (
            <tr key={user.id}>
              <th scope="row" className={`${CELL} w-full max-w-0 pl-6 text-left font-normal`}>
                <div className="flex items-center gap-3">
                  <Avatar person={user} size="xs" />
                  <div className="min-w-0">
                    <p className="truncate font-bold">{displayName(user)}</p>
                    <p className="truncate text-small text-slate-500">{user.email}</p>
                  </div>
                </div>
              </th>
              <td className={`${CELL} whitespace-nowrap`}>
                <p className="font-semibold capitalize">{user.role}</p>
                <p className="text-small text-slate-500">{user.detail}</p>
              </td>
              <td className={`${CELL} hidden whitespace-nowrap text-slate-600 xl:table-cell`}>
                {formatShortDate(new Date(user.createdAt))}
              </td>
              <td className={`${CELL} whitespace-nowrap`}>
                <UserStatusBadge status={user.status} />
                {!user.emailVerified && <p className="mt-1 text-xs text-slate-500">Email not confirmed</p>}
              </td>
              <td className={`${CELL} pr-6 whitespace-nowrap`}>
                <UserActions
                  user={user}
                  busy={busyId === user.id}
                  onStatus={onStatus}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
