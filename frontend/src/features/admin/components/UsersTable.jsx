import { useTranslation } from 'react-i18next'
import { specialtyName, translateServerMessage } from '@/i18n'
import { formatShortDate } from '@/lib/dates'
import { displayName } from '@/lib/people'
import { Avatar, UserStatusBadge } from '@/components/ui'
import UserActions from './UserActions'

const HEAD = 'border-b border-line px-3 py-3.5 text-xs font-bold tracking-[0.08em] text-muted uppercase'
const CELL = 'border-b border-sand px-3 py-3'

export default function UsersTable({ users, busyId, onStatus, onEdit, onDelete }) {
  const { t } = useTranslation()

  return (
    <div className="overflow-x-auto rounded-3xl border border-line bg-paper">
      <table className="w-full min-w-[54rem] border-separate border-spacing-0 text-[0.9375rem]">
        <thead>
          <tr>
            <th scope="col" className={`${HEAD} w-[36%] ps-5 text-start`}>
              {t('admin.users.columns.user')}
            </th>
            <th scope="col" className={`${HEAD} text-start`}>
              {t('admin.users.columns.role')}
            </th>
            <th scope="col" className={`${HEAD} text-start`}>
              {t('admin.users.columns.status')}
            </th>
            <th scope="col" className={`${HEAD} text-start`}>
              {t('admin.users.columns.joined')}
            </th>
            <th scope="col" className={`${HEAD} pe-5 text-end`}>
              {t('admin.users.columns.actions')}
            </th>
          </tr>
        </thead>
        <tbody className="[&_tr:hover>*]:bg-bone/60 [&_tr:last-child>*]:border-0">
          {users.map((user) => (
            <tr key={user.id}>
              <th scope="row" className={`${CELL} max-w-0 ps-5 text-start font-normal`}>
                <div className="flex items-center gap-3">
                  <Avatar person={user} size="xs" />
                  <div className="min-w-0">
                    <p className="truncate font-bold">{displayName(user)}</p>
                    <p dir="ltr" className="truncate text-small text-muted rtl:text-right">
                      {user.email}
                    </p>
                  </div>
                </div>
              </th>
              <td className={`${CELL} whitespace-nowrap`}>
                <p>{t(`common.roles.${user.role}`)}</p>
                {user.detail && (
                  <p className="text-small text-muted">
                    {user.role === 'doctor'
                      ? specialtyName(user.detail)
                      : translateServerMessage(user.detail)}
                  </p>
                )}
              </td>
              <td className={`${CELL} whitespace-nowrap`}>
                <UserStatusBadge status={user.status} />
                {!user.emailVerified && (
                  <p className="mt-1.5 text-xs text-muted">{t('admin.users.unverified')}</p>
                )}
              </td>
              <td className={`${CELL} whitespace-nowrap text-stone`}>
                {formatShortDate(new Date(user.createdAt))}
              </td>
              <td className={`${CELL} pe-5 whitespace-nowrap`}>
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
