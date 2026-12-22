import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { Button, EditIcon, TrashIcon } from '@/components/ui'

function IconAction({ label, danger, onClick, children }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        'flex size-9 items-center justify-center rounded-[10px] border border-line transition-colors',
        danger ? 'hover:border-rose-700 hover:text-rose-700' : 'hover:border-ink',
      )}
    >
      {children}
    </button>
  )
}

export default function UserActions({ user, busy, onStatus, onEdit, onDelete }) {
  const { t } = useTranslation()
  const pending = user.status === 'pending'
  const blocked = user.status === 'blocked'

  return (
    <div className="flex justify-end gap-1.5">
      {pending ? (
        <>
          <Button size="sm" disabled={busy} onClick={() => onStatus(user, 'active')}>
            {t('admin.approvals.approve')}
          </Button>
          <Button size="sm" variant="outline" disabled={busy} onClick={() => onStatus(user, 'blocked')}>
            {t('admin.approvals.reject')}
          </Button>
        </>
      ) : (
        <Button
          size="sm"
          variant="outline"
          disabled={busy}
          onClick={() => onStatus(user, blocked ? 'active' : 'blocked')}
        >
          {blocked ? t('admin.users.unblock') : t('admin.users.block')}
        </Button>
      )}
      {onEdit && user.role === 'doctor' && (
        <IconAction label={t('admin.users.editNamed', { name: user.firstName })} onClick={() => onEdit(user)}>
          <EditIcon size={15} />
        </IconAction>
      )}
      {onDelete && (
        <IconAction
          label={t('admin.users.deleteNamed', { name: user.firstName })}
          danger
          onClick={() => onDelete(user)}
        >
          <TrashIcon size={15} />
        </IconAction>
      )}
    </div>
  )
}
