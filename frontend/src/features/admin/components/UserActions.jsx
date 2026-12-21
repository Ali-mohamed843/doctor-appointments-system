import { Button, EditIcon, TrashIcon } from '@/components/ui'

export default function UserActions({ user, busy, onStatus, onEdit, onDelete }) {
  const blocked = user.status === 'blocked'
  return (
    <div className="flex justify-end gap-2">
      {user.status === 'pending' && (
        <Button size="sm" disabled={busy} onClick={() => onStatus(user, 'active')}>
          Approve
        </Button>
      )}
      <Button
        size="sm"
        variant={blocked ? 'secondary' : 'danger'}
        disabled={busy}
        onClick={() => onStatus(user, blocked ? 'active' : 'blocked')}
      >
        {blocked ? 'Unblock' : 'Block'}
      </Button>
      {onEdit && user.role === 'doctor' && (
        <Button
          size="sm"
          variant="secondary"
          aria-label={`Edit ${user.firstName}`}
          onClick={() => onEdit(user)}
        >
          <EditIcon size={15} />
        </Button>
      )}
      {onDelete && (
        <Button
          size="sm"
          variant="ghost"
          aria-label={`Delete ${user.firstName}`}
          onClick={() => onDelete(user)}
        >
          <TrashIcon size={15} />
        </Button>
      )}
    </div>
  )
}
