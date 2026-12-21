import { Outlet } from 'react-router'
import { BusyIndicator } from '@/components/ui'

export default function AppShell() {
  return (
    <>
      <Outlet />
      <BusyIndicator />
    </>
  )
}
