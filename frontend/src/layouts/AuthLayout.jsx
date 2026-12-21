import { Outlet, ScrollRestoration } from 'react-router'
import { Logo, MailIcon, ShieldIcon } from '@/components/ui'

const POINTS = [
  {
    icon: MailIcon,
    title: 'Verified by email',
    text: 'We send a confirmation link to activate your account.',
  },
  {
    icon: ShieldIcon,
    title: 'Doctors are reviewed',
    text: 'An admin approves every doctor before they go live.',
  },
]

export default function AuthLayout() {
  return (
    <div className="min-h-dvh p-4 sm:p-6 lg:h-dvh lg:p-4">
      <div className="mx-auto grid max-w-[77.5rem] gap-6 lg:h-full lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] lg:gap-6">
        <aside className="relative flex min-w-0 flex-col gap-6 overflow-hidden rounded-shell bg-brand-700 p-7 text-white sm:p-10 lg:gap-8 lg:p-11">
          <svg
            aria-hidden="true"
            className="absolute -right-30 -bottom-30"
            width="460"
            height="460"
            viewBox="0 0 460 460"
          >
            <circle cx="230" cy="230" r="220" fill="none" stroke="var(--color-brand-500)" strokeWidth="2" />
            <circle cx="230" cy="230" r="160" fill="none" stroke="var(--color-brand-500)" strokeWidth="2" />
            <circle cx="230" cy="230" r="100" fill="var(--color-brand-600)" />
          </svg>
          <Logo inverse className="relative" />
          <div className="relative flex flex-col gap-3 lg:mt-10 lg:gap-4">
            <h1 className="text-3xl leading-[1.08] font-extrabold tracking-tight lg:text-[2.75rem]">
              Healthcare that fits around your life.
            </h1>
            <p className="max-w-md text-[1.0625rem] leading-relaxed text-brand-100">
              One account to book visits as a patient, or to run your practice as a doctor.
            </p>
          </div>
          <div className="relative mt-auto hidden flex-col gap-3.5 lg:flex">
            {POINTS.map(({ icon: Icon, title, text }) => (
              <div
                key={title}
                className="flex items-center gap-3.5 rounded-2xl border border-white/20 bg-white/10 p-4"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-white text-brand-700">
                  <Icon size={20} />
                </span>
                <div>
                  <p className="font-bold">{title}</p>
                  <p className="text-sm text-brand-100">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </aside>
        <main className="no-scrollbar flex min-w-0 flex-col rounded-shell border border-slate-200 bg-white p-6 sm:p-10 lg:overflow-y-auto lg:px-12 lg:py-6">
          <div className="m-auto w-full max-w-[31.25rem]">
            <Outlet />
            <ScrollRestoration />
          </div>
        </main>
      </div>
    </div>
  )
}
