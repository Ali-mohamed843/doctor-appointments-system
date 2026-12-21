import { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { Link, useLocation } from 'react-router'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { ROLE_HOME } from '@/features/auth/session'
import { useGetSpecialtiesQuery } from '@/features/specialties/specialtiesApi'
import { useGetDoctorsQuery } from '@/features/doctors/doctorsApi'
import { useGetSettingsQuery } from '@/features/profile/profileApi'
import { formatFee, formatNextAvailable } from '@/features/doctors/format'
import { doctorName, initials } from '@/lib/people'
import HeroSearch from './HeroSearch'
import HeroVisual from './HeroVisual'

const TILES = [
  'bg-ink text-bone hover:text-bone',
  'bg-ember-soft text-ink hover:text-ink',
  'bg-honey text-ink hover:text-ink',
  'bg-clay text-ink hover:text-ink',
  'bg-ember text-ink hover:text-ink',
  'bg-paper text-ink border border-line hover:text-ink',
]

const AVATAR_TINTS = ['bg-honey', 'bg-ember-soft', 'bg-clay']

const STEPS = [
  ['01', 'Find your doctor', 'Filter by specialty or name and compare real profiles side by side.'],
  ['02', 'Pick an open slot', 'Only truly free times are shown. A slot locks the moment someone books it.'],
  ['03', 'Get it confirmed', 'Your doctor approves the request and the details arrive by email right away.'],
]

const HEADING = 'font-display text-[clamp(2.25rem,4.5vw,3.5rem)] leading-none font-bold'

function countLabel(count) {
  return `${count} ${count === 1 ? 'doctor' : 'doctors'}`
}

export default function LandingPage() {
  const { hash } = useLocation()
  const user = useSelector(selectCurrentUser)
  const { data: specialties = [] } = useGetSpecialtiesQuery()
  const { data: settings } = useGetSettingsQuery()
  const { data: doctors = [] } = useGetDoctorsQuery({}, { skip: user?.role !== 'patient' })

  const topRated = [...doctors]
    .filter((doctor) => doctor.rating)
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 3)
  const cancelHours = settings?.cancellationWindowHours ?? 24
  const bookingDays = settings?.bookingWindowDays ?? 30
  const doctorCta = user ? ROLE_HOME[user.role] : '/register?role=doctor'

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
  }, [hash])

  const faqs = [
    [
      'Can I cancel or reschedule?',
      `Yes — from My visits, up to ${cancelHours} hours before the appointment. After that, contact the clinic.`,
    ],
    ['How far ahead can I book?', `Up to ${bookingDays} days ahead, in the slots each doctor has opened.`],
    [
      'Are the doctors verified?',
      'Every doctor account is reviewed and approved by an admin before it can take bookings.',
    ],
  ]

  return (
    <>
      <section className="mx-auto flex max-w-[77.5rem] flex-wrap items-center gap-14 px-6 pt-18 pb-22">
        <div className="flex min-w-0 flex-[1_1_32.5rem] flex-col gap-7">
          <span className="flex animate-rise items-center gap-2.5 self-start rounded-full border border-line bg-paper px-3.5 py-2 text-sm font-semibold">
            <span className="size-2 animate-live rounded-full bg-ember" />
            Live slots · no double booking
          </span>
          <h1 className="animate-rise font-display text-[clamp(3rem,7vw,5.75rem)] leading-[0.95] font-extrabold tracking-[-0.045em] stagger-1">
            Care that fits <span className="font-medium text-ember-deep italic">your</span> calendar.
          </h1>
          <p className="max-w-[32.5rem] animate-rise text-[1.1875rem] leading-relaxed text-stone stagger-2">
            Find a trusted specialist, see the times they are really free, and book in under a minute. The
            confirmation lands in your inbox.
          </p>
          <HeroSearch specialties={specialties} />
          <div className="flex animate-rise flex-wrap gap-x-7 gap-y-2.5 text-sm font-semibold text-stone stagger-4">
            <span>✓ Admin-verified doctors</span>
            <span>✓ Email confirmation</span>
            <span>✓ Free cancel up to {cancelHours} h before</span>
          </div>
        </div>
        <HeroVisual doctor={topRated[0]} />
      </section>

      {specialties.length > 0 && (
        <section
          aria-label="Specialties strip"
          className="overflow-hidden border-y border-line bg-paper py-7"
        >
          <div className="flex w-max animate-marquee gap-4 font-display text-[2.125rem] font-bold whitespace-nowrap">
            {[0, 1].map((copy) =>
              specialties.map((specialty) => (
                <span key={`${copy}-${specialty.id}`} aria-hidden={copy === 1} className="flex gap-4">
                  <span>{specialty.name}</span>
                  <span className="text-ember">✦</span>
                </span>
              )),
            )}
          </div>
        </section>
      )}

      <section id="specialties" className="mx-auto max-w-[77.5rem] scroll-mt-24 px-6 pt-24 pb-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className={`${HEADING} max-w-[40rem]`}>Pick a specialty. We&apos;ll show who&apos;s free.</h2>
          <Link to="/doctors" className="font-semibold">
            All {specialties.length} specialties →
          </Link>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] gap-4">
          {specialties.map((specialty, index) => (
            <Link
              key={specialty.id}
              to={`/doctors?specialty=${specialty.id}`}
              className={`flex min-h-45 lift flex-col justify-between gap-10 rounded-[28px] p-6 ${TILES[index % TILES.length]}`}
            >
              <span className="flex justify-between text-sm font-semibold">
                <span>{String(index + 1).padStart(2, '0')}</span>
                <span>{countLabel(specialty.doctorCount ?? 0)}</span>
              </span>
              <span>
                <span className="block font-display text-[1.875rem] font-bold tracking-[-0.02em]">
                  {specialty.name}
                </span>
                {specialty.description && (
                  <span className="mt-1 line-clamp-2 block text-[0.9375rem] opacity-80">
                    {specialty.description}
                  </span>
                )}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section id="how" className="mx-auto max-w-[77.5rem] scroll-mt-24 px-6 py-20">
        <h2 className={`${HEADING} mb-12`}>Three steps. No phone calls.</h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(17.5rem,1fr))] gap-10">
          {STEPS.map(([number, title, text], index) => (
            <div key={number} className="flex flex-col gap-4">
              <div
                className="h-[3px] origin-left animate-grow-x bg-ink"
                style={{ animationDelay: `${index * 0.25}s` }}
              />
              <span className="font-display text-7xl leading-none font-extrabold text-ember">{number}</span>
              <h3 className="text-[1.375rem] font-bold">{title}</h3>
              <p className="leading-relaxed text-stone">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {topRated.length > 0 && (
        <section className="mx-auto max-w-[77.5rem] px-6 pt-10 pb-24">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className={HEADING}>Top rated right now</h2>
            <Link to="/doctors" className="font-semibold">
              See every doctor →
            </Link>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(18.75rem,1fr))] gap-5">
            {topRated.map((doctor, index) => (
              <Link
                key={doctor.id}
                to={`/doctors/${doctor.id}`}
                className="flex lift flex-col gap-5 rounded-[28px] border border-line bg-paper p-6"
              >
                <span className="flex items-center gap-4">
                  <span
                    className={`flex size-16 items-center justify-center rounded-[20px] font-display text-[1.375rem] font-extrabold tracking-normal ${AVATAR_TINTS[index]}`}
                  >
                    {initials(doctor)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-lg font-bold">{doctorName(doctor)}</span>
                    <span className="block text-sm text-muted">{doctor.specialty?.name}</span>
                  </span>
                  <span className="font-bold">★ {doctor.rating.toFixed(1)}</span>
                </span>
                {(doctor.clinicName || doctor.location) && (
                  <span className="text-sm text-stone">
                    {[doctor.clinicName, doctor.location].filter(Boolean).join(' · ')}
                  </span>
                )}
                <span className="mt-auto flex items-center justify-between gap-3 border-t border-dashed border-line pt-4">
                  <span className="text-sm">
                    <b>{formatNextAvailable(doctor.nextAvailable)}</b>
                    {doctor.nextAvailable && ' next free'}
                  </span>
                  <span className="rounded-full bg-ink px-3.5 py-2 text-sm font-semibold text-bone">
                    {formatFee(doctor.fee)}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section id="for-doctors" className="scroll-mt-16 bg-ink dots text-bone">
        <div className="mx-auto flex max-w-[77.5rem] flex-wrap items-center gap-14 px-6 py-26">
          <div className="flex flex-[1_1_26.25rem] flex-col gap-6">
            <span className="text-sm font-semibold tracking-[0.08em] text-ember uppercase">For doctors</span>
            <h2 className="font-display text-[clamp(2.5rem,5vw,4rem)] leading-[0.98] font-bold tracking-[-0.04em]">
              Run your practice, not your phone.
            </h2>
            <p className="max-w-[30rem] text-lg leading-relaxed text-mist">
              Set weekly hours and time off, approve requests in one tap, and keep a short note on every
              visit. Your own workspace, built for the clinic day.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to={doctorCta}
                className="nudge rounded-full bg-ember px-6 py-4 font-bold text-ink hover:text-ink"
              >
                {user ? 'Open my workspace' : 'Join as a doctor'}
              </Link>
              {!user && (
                <Link
                  to="/login"
                  className="rounded-full border border-bone/30 px-6 py-4 font-semibold text-bone hover:text-bone"
                >
                  Doctor sign in
                </Link>
              )}
            </div>
          </div>
          <div
            aria-hidden="true"
            className="flex min-w-0 flex-[1_1_30rem] lift flex-col gap-3 rounded-[28px] bg-bone p-6 text-ink"
          >
            <div className="flex items-center justify-between gap-3">
              <b className="text-lg">Today · 5 visits</b>
              <span className="rounded-full bg-honey px-3 py-1.5 text-small font-semibold text-honey-ink">
                2 requests waiting
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-paper p-3">
              <b className="w-14">09:00</b>
              <span className="flex-1">Blood pressure review</span>
              <span className="rounded-full bg-ink px-2.5 py-1 text-small font-semibold text-bone">
                Completed
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-ember p-3">
              <b className="w-14">11:00</b>
              <span className="flex-1 font-semibold">ECG follow-up · now</span>
              <span className="rounded-full bg-ink px-2.5 py-1 text-small font-semibold text-bone">
                In visit
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-paper p-3">
              <b className="w-14">14:30</b>
              <span className="flex-1">First visit</span>
              <span className="rounded-full bg-ember-soft px-2.5 py-1 text-small font-semibold text-ember-ink">
                Confirmed
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto flex max-w-[77.5rem] flex-wrap gap-12 px-6 py-24">
        <h2 className={`${HEADING} flex-[1_1_20rem]`}>Good to know</h2>
        <div className="flex flex-[2_1_35rem] flex-col">
          {faqs.map(([question, answer], index) => (
            <details
              key={question}
              open={index === 0}
              className="group border-t border-ink py-6 last:border-b"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xl font-semibold">
                {question}
                <span className="text-2xl transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 leading-relaxed text-stone">{answer}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  )
}
