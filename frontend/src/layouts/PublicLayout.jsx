import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { Link, NavLink, Outlet, ScrollRestoration } from 'react-router'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { ROLE_HOME } from '@/features/auth/session'
import { cn } from '@/lib/cn'
import { Button, LanguageSwitch, Logo } from '@/components/ui'
import { usePrefetch } from '@/routes/usePrefetch'
import AccountMenu from './AccountMenu'

const GUEST_NAV = [
  { to: '/doctors', label: 'common.nav.findDoctor' },
  { to: '/#specialties', label: 'common.nav.specialties' },
  { to: '/#how', label: 'common.nav.how' },
  { to: '/#for-doctors', label: 'common.nav.forDoctors' },
]

const PATIENT_NAV = [
  { to: '/doctors', label: 'common.nav.findDoctor' },
  { to: '/appointments', label: 'common.nav.visits' },
  { to: '/#how', label: 'common.nav.how' },
]

const FOOTER_LINKS = [
  { to: '/doctors', label: 'common.nav.findDoctor' },
  { to: '/appointments', label: 'common.nav.visits' },
  { to: '/login', label: 'common.nav.signIn' },
]

function NavItem({ to, label }) {
  const { t } = useTranslation()
  const prefetch = usePrefetch(to)

  if (to.includes('#')) {
    return <Link to={to}>{t(label)}</Link>
  }
  return (
    <NavLink
      to={to}
      {...prefetch}
      className={({ isActive }) => cn(isActive && 'border-b-2 border-ember font-bold')}
    >
      {t(label)}
    </NavLink>
  )
}

export default function PublicLayout() {
  const { t } = useTranslation()
  const user = useSelector(selectCurrentUser)
  const isPatient = user?.role === 'patient'
  const nav = isPatient ? PATIENT_NAV : GUEST_NAV

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-bone/85 backdrop-blur-[14px]">
        <nav
          aria-label={t('common.nav.main')}
          className="mx-auto flex max-w-[77.5rem] flex-wrap items-center gap-x-8 gap-y-3 px-6 py-4"
        >
          <Logo />
          <div className="order-3 flex w-full flex-wrap gap-x-7 gap-y-1 text-[0.9375rem] font-medium sm:order-none sm:w-auto sm:flex-1">
            {nav.map((item) => (
              <NavItem key={item.label} {...item} />
            ))}
          </div>
          <div className="ms-auto flex items-center gap-1.5 sm:ms-0 sm:gap-2.5">
            <LanguageSwitch compact className="max-sm:px-2" />
            {isPatient && <AccountMenu user={user} />}
            {user && !isPatient && (
              <Button to={ROLE_HOME[user.role]} size="lg">
                {t('common.nav.workspace')}
              </Button>
            )}
            {!user && (
              <>
                <Link
                  to="/login"
                  className="px-4 py-3 text-[0.9375rem] font-semibold whitespace-nowrap max-sm:px-2"
                >
                  {t('common.nav.signIn')}
                </Link>
                <Button to="/doctors" size="lg" className="nudge">
                  {t('common.nav.book')}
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
          <p
            dir="ltr"
            className="font-display text-[clamp(3.5rem,10vw,8.75rem)] leading-[0.8] font-extrabold tracking-[-0.06em]"
          >
            careslot<span className="text-ember">.</span>
          </p>
          <div className="flex flex-wrap gap-x-7 gap-y-3 text-[0.9375rem] text-stone">
            {FOOTER_LINKS.map((item) => (
              <Link key={item.label} to={item.to}>
                {t(item.label)}
              </Link>
            ))}
            <span>© {new Date().getFullYear()} CareSlot</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
