import { useTranslation } from 'react-i18next'
import { NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { cn } from '@/lib/cn'
import { LanguageSwitch, Logo } from '@/components/ui'

const WORDS = ['booked', 'confirmed', 'remembered']

const TABS = [
  { to: '/login', label: 'auth.tabs.signIn' },
  { to: '/register', label: 'auth.tabs.register' },
]

export default function AuthLayout() {
  const { t } = useTranslation()
  const { pathname } = useLocation()
  const showTabs = TABS.some((tab) => tab.to === pathname)

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh lg:flex-row">
      <section className="relative flex min-h-[26rem] flex-col justify-between gap-12 overflow-hidden bg-ink dots px-8 py-10 text-bone sm:px-12 lg:min-h-0 lg:flex-1">
        <div className="relative flex items-center justify-between gap-4">
          <Logo inverse />
          <LanguageSwitch inverse />
        </div>
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          className="absolute -end-45 top-1/2 -mt-65 size-130 animate-orbit"
        >
          <circle cx="50" cy="50" r="46" fill="none" stroke="rgb(244 239 230 / 0.18)" strokeWidth="0.4" />
          <circle cx="50" cy="50" r="30" fill="none" stroke="rgb(244 239 230 / 0.18)" strokeWidth="0.4" />
          <circle cx="50" cy="4" r="3" fill="#FF6A3D" />
          <circle cx="80" cy="50" r="2" fill="#F4EFE6" />
        </svg>
        <div className="relative flex max-w-[32.5rem] flex-col gap-5">
          <h1 className="font-display text-[clamp(2.75rem,5.5vw,4.75rem)] leading-[1.05] font-extrabold tracking-[-0.045em]">
            {t('auth.hero.title')}
            <br />
            <span className="inline-block h-(--word-height) overflow-hidden align-bottom">
              <span className="flex animate-words flex-col text-ember">
                {WORDS.map((word) => (
                  <span key={word} className="h-(--word-height) leading-(--word-height)">
                    {t(`auth.hero.words.${word}`)}
                  </span>
                ))}
              </span>
            </span>
          </h1>
          <p className="text-lg leading-relaxed text-mist">{t('auth.hero.description')}</p>
        </div>
        <p className="relative text-sm text-faint">© {new Date().getFullYear()} CareSlot</p>
      </section>
      <main className="no-scrollbar flex flex-1 px-6 py-10 lg:overflow-y-auto lg:py-2">
        <div className="m-auto flex w-full max-w-[28rem] animate-rise flex-col gap-5 short:gap-3">
          {showTabs && (
            <nav aria-label={t('auth.tabs.label')} className="flex rounded-full bg-sand p-1.5">
              {TABS.map((tab) => (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  className={({ isActive }) =>
                    cn(
                      'flex min-h-11 flex-1 items-center justify-center rounded-full text-[0.9375rem] font-semibold transition-colors duration-250',
                      isActive ? 'bg-ink text-bone hover:text-bone' : 'text-ink',
                    )
                  }
                >
                  {t(tab.label)}
                </NavLink>
              ))}
            </nav>
          )}
          <Outlet />
          <ScrollRestoration />
        </div>
      </main>
    </div>
  )
}
