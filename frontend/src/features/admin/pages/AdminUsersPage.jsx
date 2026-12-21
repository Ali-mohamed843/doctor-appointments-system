import { PageHeader } from '@/components/ui'
import UsersPanel from '../components/UsersPanel'

export default function AdminUsersPage() {
  return (
    <>
      <PageHeader
        eyebrow="Admin"
        title="Users"
        description="Approve new doctors, block accounts and manage doctor profiles."
      />
      <UsersPanel full />
    </>
  )
}
