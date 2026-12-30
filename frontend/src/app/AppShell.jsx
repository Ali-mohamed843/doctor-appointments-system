import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { Outlet } from 'react-router'
import { BusyIndicator } from '@/components/ui'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { loadNextPages } from './pages'

export default function AppShell() {
  const role = useSelector(selectCurrentUser)?.role

  useEffect(() => loadNextPages(role), [role])

  return (
    <>
      <Outlet />
      <BusyIndicator />
    </>
  )
}
