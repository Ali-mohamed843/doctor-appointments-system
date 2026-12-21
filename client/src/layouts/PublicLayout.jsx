import { useSelector } from 'react-redux'
import { Link, Outlet, ScrollRestoration } from 'react-router'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { ROLE_HOME } from '@/features/auth/session'
import { Button, Logo } from '@/components/ui'

const NAV = [
  { to: '/doctors', label: 'Find doctors' },
  { to: '/#specialties', label: 'Specialties' },
  { to: '/#how', label: 'How it works' },
  { to: '/register?role=doctor', label: 'For doctors' },
]

export default function PublicLayout() {
  const user = useSelector(selectCurrentUser)

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-[75rem] flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Logo />
          <nav aria-label="Main" className="hidden flex-wrap gap-7 text-[0.9375rem] font-medium md:flex">
            {NAV.map((item) => (
              <Link key={item.label} to={item.to} className="text-slate-700 hover:text-brand-700">
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex gap-2.5">
            {user ? (
              <Button to={ROLE_HOME[user.role]}>Go to dashboard</Button>
            ) : (
              <>
                <Button to="/login" variant="secondary">
                  Log in
                </Button>
                <Button to="/register">Get started</Button>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
        <ScrollRestoration />
      </main>
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[75rem] flex-wrap justify-between gap-4 px-6 py-8 text-sm text-slate-500">
          <span className="font-bold text-ink">CareSlot</span>
          <span>Book trusted doctors in a few taps</span>
          <span>© {new Date().getFullYear()} CareSlot</span>
        </div>
      </footer>
    </div>
  )
}
