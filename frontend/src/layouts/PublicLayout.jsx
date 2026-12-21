import { useSelector } from 'react-redux'
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { ROLE_HOME } from '@/features/auth/session'
import { cn } from '@/lib/cn'
import { Button, Logo } from '@/components/ui'
import AccountMenu from './AccountMenu'

const GUEST_NAV = [
  { to: '/doctors', label: 'Find a doctor' },
  { to: '/#specialties', label: 'Specialties' },
  { to: '/#how', label: 'How it works' },
  { to: '/#for-doctors', label: 'For doctors' },
]

const PATIENT_NAV = [
  { to: '/doctors', label: 'Find a doctor' },
  { to: '/appointments', label: 'My visits' },
  { to: '/#how', label: 'How it works' },
]

const FOOTER_LINKS = [
  { to: '/doctors', label: 'Find a doctor' },
  { to: '/appointments', label: 'My visits' },
  { to: '/login', label: 'Sign in' },
]

function NavItem({ to, label }) {
  if (to.includes('#')) {
    return <Link to={to}>{label}</Link>
  }
  return (
    <NavLink to={to} className={({ isActive }) => cn(isActive && 'border-b-2 border-ember font-bold')}>
      {label}
    </NavLink>
  )
}

export default function PublicLayout() {
  const user = useSelector(selectCurrentUser)
  const isPatient = user?.role === 'patient'
  const nav = isPatient ? PATIENT_NAV : GUEST_NAV

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-bone/85 backdrop-blur-[14px]">
        <nav
          aria-label="Main"
          className="mx-auto flex max-w-[77.5rem] flex-wrap items-center gap-x-8 gap-y-3 px-6 py-4"
        >
          <Logo />
          <div className="order-3 flex w-full flex-wrap gap-x-7 gap-y-1 text-[0.9375rem] font-medium sm:order-none sm:w-auto sm:flex-1">
            {nav.map((item) => (
              <NavItem key={item.label} {...item} />
            ))}
          </div>
          <div className="ml-auto flex items-center gap-2.5 sm:ml-0">
            {isPatient && <AccountMenu user={user} />}
            {user && !isPatient && (
              <Button to={ROLE_HOME[user.role]} size="lg">
                Open workspace
              </Button>
            )}
            {!user && (
              <>
                <Link to="/login" className="px-4 py-3 text-[0.9375rem] font-semibold">
                  Sign in
                </Link>
                <Button to="/doctors" size="lg" className="nudge">
                  Book a visit
                </Button>
              </>
            )}
          </div>
        </nav>
      </header>
      <main className="flex-1">
        <Outlet />
        <ScrollRestoration />
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[77.5rem] flex-wrap items-end justify-between gap-8 px-6 pt-14 pb-10">
          <p className="font-display text-[clamp(3.5rem,10vw,8.75rem)] leading-[0.8] font-extrabold tracking-[-0.06em]">
            careslot<span className="text-ember">.</span>
          </p>
          <div className="flex flex-wrap gap-x-7 gap-y-3 text-[0.9375rem] text-stone">
            {FOOTER_LINKS.map((item) => (
              <Link key={item.label} to={item.to}>
                {item.label}
              </Link>
            ))}
            <span>© {new Date().getFullYear()} CareSlot</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
