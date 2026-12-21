import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { useGetSpecialtiesQuery } from '@/features/specialties/specialtiesApi'
import { specialtyVisual } from '@/features/specialties/specialtyVisuals'
import { Button, MailIcon, ShieldIcon, UserIcon } from '@/components/ui'
import HeroSearch from './HeroSearch'
import HeroVisual from './HeroVisual'

const TRUST = [
  { icon: MailIcon, label: 'Email confirmations' },
  { icon: ShieldIcon, label: 'Secure sign-in' },
  { icon: UserIcon, label: 'Admin-verified doctors' },
]

const STEPS = [
  ['01', 'Find your doctor', 'Filter by specialty, name or availability and compare profiles side by side.'],
  [
    '02',
    'Pick an open slot',
    'See real-time availability. Taken times are locked the moment someone books them.',
  ],
  ['03', 'Get it confirmed', 'Your doctor approves, and a confirmation email arrives with every detail.'],
]

const ROLES = [
  {
    tag: 'Patients',
    tone: 'bg-brand-100 text-brand-800',
    title: 'Book and manage visits',
    points: [
      'Browse doctors with filters',
      'Book, cancel or reschedule',
      'Track status from pending to completed',
      'Edit your personal profile',
    ],
    cta: { to: '/register', label: 'Create a patient account →' },
  },
  {
    tag: 'Doctors',
    tone: 'bg-peach text-orange-800',
    title: 'Own your schedule',
    points: [
      'Set weekly availability',
      'Approve or reject requests',
      'Add notes to each visit',
      'Manage specialty, bio & contact',
    ],
    cta: { to: '/register?role=doctor', label: 'Join as a doctor →' },
  },
  {
    tag: 'Admins',
    tone: 'bg-indigo-100 text-indigo-800',
    title: 'Run the system',
    points: [
      'View every user and appointment',
      'Approve or block accounts',
      'Manage specialties & doctors',
      'Configure system settings',
    ],
    cta: { to: '/login', label: 'Admin log in →' },
  },
]

function SectionLabel({ children }) {
  return <p className="text-sm font-bold tracking-[0.08em] text-brand-700 uppercase">{children}</p>
}

export default function LandingPage() {
  const { hash } = useLocation()
  const { data: specialties = [] } = useGetSpecialtiesQuery()

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
  }, [hash])

  return (
    <>
      <section className="mx-auto flex max-w-[75rem] flex-wrap items-center gap-12 px-6 pt-18 pb-16">
        <div className="flex min-w-0 flex-[1_1_30rem] flex-col gap-6">
          <span className="flex items-center gap-2 self-start rounded-full border border-chip bg-white px-3.5 py-1.5 text-small font-semibold text-brand-800">
            <span className="size-2 rounded-full bg-brand-500" />
            Live availability · zero double booking
          </span>
          <h1 className="text-5xl leading-[1.04] font-extrabold tracking-[-0.035em] sm:text-6xl">
            Your doctor,
            <br />
            on <span className="text-brand-700">your</span> schedule.
          </h1>
          <p className="max-w-[31.25rem] text-lg leading-relaxed text-slate-600">
            Find the right specialist, see their real open slots, and book in a few taps. Your confirmation
            lands in your inbox instantly.
          </p>
          <HeroSearch specialties={specialties} />
          <div className="flex flex-wrap gap-5 text-sm font-semibold text-slate-700">
            {TRUST.map(({ icon: Icon, label }) => (
              <span key={label} className="flex items-center gap-2">
                <Icon size={18} className="text-brand-700" />
                {label}
              </span>
            ))}
          </div>
        </div>
        <HeroVisual />
      </section>

      <section id="specialties" className="mx-auto max-w-[75rem] scroll-mt-24 px-6 pt-10 pb-18">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <SectionLabel>Specialties</SectionLabel>
            <h2 className="mt-2 text-[2.375rem] font-extrabold tracking-tight">Care for every part of you</h2>
          </div>
          <Link to="/doctors" className="text-[0.9375rem] font-bold">
            Browse all doctors →
          </Link>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(10.5rem,1fr))] gap-4">
          {specialties.map((specialty) => {
            const { icon: Icon, tile } = specialtyVisual(specialty.name)
            return (
              <Link
                key={specialty.id}
                to={`/doctors?specialty=${specialty.id}`}
                className="flex lift flex-col gap-3.5 rounded-tile border border-slate-200 bg-white p-5.5 text-ink hover:text-ink"
              >
                <span className={`flex size-12 items-center justify-center rounded-field ${tile}`}>
                  <Icon size={24} />
                </span>
                <span className="text-base font-bold">{specialty.name}</span>
                <span className="text-small text-slate-500">{specialty.description}</span>
              </Link>
            )
          })}
        </div>
      </section>

      <section id="how" className="scroll-mt-16 border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-[75rem] px-6 py-20">
          <div className="mx-auto mb-12 max-w-[38.75rem] text-center">
            <SectionLabel>How it works</SectionLabel>
            <h2 className="mt-2 mb-3 text-[2.375rem] font-extrabold tracking-tight">
              Booked in three calm steps
            </h2>
            <p className="text-[1.0625rem] leading-relaxed text-slate-600">
              Every slot is checked live against the doctor&apos;s schedule, so two people can never grab the
              same time.
            </p>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(16rem,1fr))] gap-6">
            {STEPS.map(([number, title, text]) => (
              <div key={number} className="flex flex-col gap-3.5 rounded-3xl bg-canvas p-7">
                <span className="text-[2.75rem] font-extrabold tracking-tighter text-step">{number}</span>
                <span className="text-xl font-bold">{title}</span>
                <span className="leading-relaxed text-slate-600">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[75rem] px-6 py-20">
        <div className="mb-10 max-w-[38.75rem]">
          <SectionLabel>One platform, three roles</SectionLabel>
          <h2 className="mt-2 text-[2.375rem] font-extrabold tracking-tight">Built for the whole clinic</h2>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(18.75rem,1fr))] gap-5">
          {ROLES.map((role) => (
            <div
              key={role.tag}
              className="flex lift flex-col gap-4.5 rounded-[1.625rem] border border-slate-200 bg-white p-7.5"
            >
              <span className={`self-start rounded-full px-3 py-1.5 text-small font-bold ${role.tone}`}>
                {role.tag}
              </span>
              <span className="text-[1.375rem] font-bold">{role.title}</span>
              <ul className="list-disc pl-4.5 leading-[1.9] text-slate-600">
                {role.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <Link to={role.cta.to} className="mt-auto font-bold">
                {role.cta.label}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[75rem] px-6 pb-20">
        <div className="relative flex flex-wrap items-center justify-between gap-8 overflow-hidden rounded-shell bg-brand-700 p-10 sm:p-14">
          <svg
            aria-hidden="true"
            className="absolute -top-15 -right-15"
            width="320"
            height="320"
            viewBox="0 0 320 320"
          >
            <circle cx="160" cy="160" r="150" fill="none" stroke="var(--color-brand-500)" strokeWidth="2" />
            <circle cx="160" cy="160" r="100" fill="none" stroke="var(--color-brand-500)" strokeWidth="2" />
          </svg>
          <div className="relative max-w-[35rem]">
            <h2 className="mb-3 text-4xl font-extrabold tracking-tight text-white">Are you a doctor?</h2>
            <p className="text-[1.0625rem] leading-relaxed text-brand-100">
              Join CareSlot, publish your hours, and let patients book the slots that suit you.
            </p>
          </div>
          <Button to="/register?role=doctor" variant="inverse" size="lg" className="relative">
            Join as a doctor
          </Button>
        </div>
      </section>
    </>
  )
}
