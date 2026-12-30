import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { NavLink, Outlet, ScrollRestoration, useNavigate } from 'react-router'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { useLogoutMutation } from '@/features/auth/authApi'
import { specialtyName } from '@/i18n'
import { cn } from '@/lib/cn'
import { displayName } from '@/lib/people'
import { usePrefetch } from '@/routes/usePrefetch'
import { Avatar, CloseIcon, LanguageSwitch, Logo, LogoutIcon, MenuIcon } from '@/components/ui'
import { NAVIGATION } from './navigation'
import { useNavBadges } from './useNavBadges'

function SidebarLink({ to, ...props }) {
  return <NavLink to={to} {...usePrefetch(to)} {...props} />
}

function Sidebar({ user, onNavigate }) {
  const { t } = useTranslation()
  const config = NAVIGATION[user.role]
  const badges = useNavBadges(user.role)
  const [logout, { isLoading }] = useLogoutMutation()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const caption =
    user.role === 'doctor' ? specialtyName(user.specialty) || t('common.roles.doctor') : t(config.caption)

  return (
    <div className="flex h-full flex-col gap-7 px-4 py-6">
      <div className="flex items-center gap-2.5 px-2">
        <Logo inverse to={user.role === 'doctor' ? '/doctor' : '/admin'} className="text-[1.375rem]" />
        <span className={cn('ms-auto rounded-full px-2.5 py-1 text-xs font-bold', config.tag.className)}>
          {t(config.tag.label)}
        </span>
      </div>
      <nav
        aria-label={t('common.workspace.label')}
        className="flex flex-col gap-1 text-[0.9375rem] font-medium"
      >
        {config.items.map(({ to, label, icon: Icon, end, badge }) => {
          const count = badge ? badges[badge] : 0
          return (
            <SidebarLink
              key={to}
              to={to}
              end={end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex min-h-11 items-center gap-3 rounded-control px-3 transition-colors',
                  isActive
                    ? 'bg-bone font-bold text-ink hover:text-ink'
                    : 'text-mist hover:bg-bone/8 hover:text-bone',
                )
              }
            >
              <Icon size={18} />
              {t(label)}
              {count > 0 && (
                <span className="ms-auto rounded-full bg-ember px-2 py-0.5 text-xs font-bold text-ink">
                  {count}
                </span>
              )}
            </SidebarLink>
          )
        })}
      </nav>
      <div className="mt-auto flex flex-col gap-3">
        <LanguageSwitch inverse className="self-start" />
        <div className="flex items-center gap-3 rounded-[18px] bg-bone/6 p-3">
          <Avatar person={user} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold rtl:whitespace-normal">{displayName(user)}</p>
            <p className="truncate text-small text-faint">{caption}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoading}
            aria-label={t('common.actions.logOut')}
            title={t('common.actions.logOut')}
            className="flex size-9 items-center justify-center rounded-[10px] text-mist hover:bg-bone/10 hover:text-ember"
          >
            <LogoutIcon size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default function DashboardLayout() {
  const { t } = useTranslation()
  const user = useSelector(selectCurrentUser)
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen lg:flex">
      <div className="sticky top-0 z-30 flex items-center justify-between bg-ink px-4 py-3 text-bone lg:hidden">
        <Logo inverse to={user.role === 'doctor' ? '/doctor' : '/admin'} />
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? t('common.actions.closeMenu') : t('common.actions.openMenu')}
          aria-expanded={menuOpen}
          className="flex size-10 items-center justify-center rounded-control border border-bone/25 text-bone"
        >
          {menuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
        </button>
      </div>
      <aside
        className={cn(
          'bg-ink text-bone lg:sticky lg:top-0 lg:block lg:h-screen lg:w-62 lg:shrink-0',
          menuOpen ? 'block' : 'hidden',
        )}
      >
        <Sidebar user={user} onNavigate={() => setMenuOpen(false)} />
      </aside>
      <main className="flex min-w-0 flex-1 flex-col gap-7 px-4 pt-8 pb-12 sm:px-[clamp(1rem,3vw,2.5rem)]">
        <Outlet />
        <ScrollRestoration />
      </main>
    </div>
  )
}
