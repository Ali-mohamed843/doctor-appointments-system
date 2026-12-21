import { useSelector } from 'react-redux'
import { Navigate, Outlet } from 'react-router'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { ROLE_HOME } from '@/features/auth/session'

export default function GuestOnly() {
  const user = useSelector(selectCurrentUser)
  if (user) return <Navigate to={ROLE_HOME[user.role]} replace />
  return <Outlet />
}
