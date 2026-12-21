import { useState } from 'react'
import { useSelector } from 'react-redux'
import { NavLink, Outlet, ScrollRestoration, useNavigate } from 'react-router'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { useLogoutMutation } from '@/features/auth/authApi'
import { cn } from '@/lib/cn'
import { displayName } from '@/lib/people'
import { Avatar, CloseIcon, Logo, LogoutIcon, MenuIcon } from '@/components/ui'
import { NAVIGATION } from './navigation'
import { useNavBadges } from './useNavBadges'

function Sidebar({ user, onNavigate }) {
  const config = NAVIGATION[user.role]
  const badges = useNavBadges(user.role)
  const [logout, { isLoading }] = useLogoutMutation()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const caption = user.role === 'doctor' ? 'Doctor' : config.caption

  return (
    <div className="flex h-full flex-col gap-7 px-4.5 py-6">
      <Logo
        className="px-2"
        badge={
          config.tag && (
            <span className={cn('rounded-full px-2 py-0.5 text-[0.6875rem] font-bold', config.tag.className)}>
              {config.tag.label}
            </span>
          )
        }
      />
      <nav aria-label="Dashboard" className="flex flex-col gap-1 text-[0.9375rem] font-semibold">
        {config.items.map(({ to, label, icon: Icon, end, badge }) => {
          const count = badge ? badges[badge] : null
          return (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-control px-3.5 py-3 transition-colors',
                  isActive
                    ? (config.activeClass ?? 'bg-brand-50 text-brand-700')
                    : 'text-slate-700 hover:bg-slate-100 hover:text-ink',
                )
              }
            >
              <Icon size={20} />
              {label}
              {count?.count > 0 && (
                <span className={cn('ml-auto rounded-full px-2 py-0.5 text-xs text-white', count.className)}>
                  {count.count}
                </span>
              )}
            </NavLink>
          )
        })}
      </nav>
      <div className="mt-auto flex flex-col gap-2">
        <div className="flex items-center gap-3 rounded-2xl bg-canvas p-3">
          <Avatar person={user} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">{displayName(user)}</p>
            <p className="text-xs text-slate-500">{caption}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoading}
            aria-label="Log out"
            title="Log out"
            className="flex size-9 items-center justify-center rounded-control text-slate-500 hover:bg-white hover:text-rose-700"
          >
            <LogoutIcon size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default function DashboardLayout() {
  const user = useSelector(selectCurrentUser)
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen lg:flex">
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <Logo />
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          className="flex size-10 items-center justify-center rounded-control border border-slate-200"
        >
          {menuOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
        </button>
      </div>
      <aside
        className={cn(
          'border-r border-slate-200 bg-white lg:sticky lg:top-0 lg:block lg:h-screen lg:w-65 lg:shrink-0',
          menuOpen ? 'block' : 'hidden',
        )}
      >
        <Sidebar user={user} onNavigate={() => setMenuOpen(false)} />
      </aside>
      <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 py-6 sm:px-10 sm:pt-8 sm:pb-12">
        <Outlet />
        <ScrollRestoration />
      </main>
    </div>
  )
}
