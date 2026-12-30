import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router'
import { selectAuthStatus, selectCurrentUser } from '@/features/auth/authSlice'
import { ROLE_HOME } from '@/features/auth/session'
import { PageLoader } from '@/components/ui'

export default function RequireRole({ roles }) {
  const { t } = useTranslation()
  const user = useSelector(selectCurrentUser)
  const status = useSelector(selectAuthStatus)
  const location = useLocation()

  if (!user && status !== 'ready') {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <PageLoader label={t('common.status.session')} />
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  if (!roles.includes(user.role)) return <Navigate to={ROLE_HOME[user.role]} replace />
  return <Outlet />
}
