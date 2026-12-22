import { useEffect } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { Link, useLocation } from 'react-router'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { ROLE_HOME } from '@/features/auth/session'
import { useGetSpecialtiesQuery } from '@/features/specialties/specialtiesApi'
import { useGetDoctorsQuery } from '@/features/doctors/doctorsApi'
import { useGetSettingsQuery } from '@/features/profile/profileApi'
import { formatFee, formatNextAvailable } from '@/features/doctors/format'
import { joinDetails, specialtyDescription, specialtyName } from '@/i18n'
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

const TOP_RATED = { sort: 'rating', pageSize: 3 }

const AVATAR_TINTS = ['bg-honey', 'bg-ember-soft', 'bg-clay']

const STEPS = [
  ['01', 'find'],
  ['02', 'pick'],
  ['03', 'confirm'],
]

const HEADING = 'font-display text-[clamp(2.25rem,4.5vw,3.5rem)] leading-none font-bold'

export default function LandingPage() {
  const { t } = useTranslation()
  const { hash } = useLocation()
  const user = useSelector(selectCurrentUser)
  const { data: specialties = [] } = useGetSpecialtiesQuery()
  const { data: settings } = useGetSettingsQuery()
  const { data: doctors } = useGetDoctorsQuery(TOP_RATED, { skip: user?.role !== 'patient' })

  const topRated = doctors?.items.filter((doctor) => doctor.rating) ?? []
  const cancelHours = settings?.cancellationWindowHours ?? 24
  const bookingDays = settings?.bookingWindowDays ?? 30
  const doctorCta = user ? ROLE_HOME[user.role] : '/register?role=doctor'

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
  }, [hash])

  const faqs = [
    [t('landing.faq.cancelQuestion'), t('landing.faq.cancelAnswer', { count: cancelHours })],
    [t('landing.faq.aheadQuestion'), t('landing.faq.aheadAnswer', { count: bookingDays })],
    [t('landing.faq.verifiedQuestion'), t('landing.faq.verifiedAnswer')],
  ]

  return (
    <>
      <section className="mx-auto flex max-w-[77.5rem] flex-wrap items-center gap-14 px-6 pt-18 pb-22">
        <div className="flex min-w-0 flex-[1_1_32.5rem] flex-col gap-7">
          <h1 className="animate-rise font-display text-[clamp(3rem,7vw,5.75rem)] leading-[0.95] font-extrabold tracking-[-0.045em] stagger-1">
            <Trans
              i18nKey="landing.hero.title"
              components={{ em: <span className="font-medium text-ember-deep italic rtl:not-italic" /> }}
            />
          </h1>
          <p className="max-w-[32.5rem] animate-rise text-[1.1875rem] leading-relaxed text-stone stagger-2">
            {t('landing.hero.description')}
          </p>
          <HeroSearch specialties={specialties} />
          <div className="flex animate-rise flex-wrap gap-x-7 gap-y-2.5 text-sm font-semibold text-stone stagger-4">
            <span>✓ {t('landing.hero.verified')}</span>
            <span>✓ {t('landing.hero.email')}</span>
            <span>✓ {t('landing.hero.cancel', { count: cancelHours })}</span>
          </div>
        </div>
        <HeroVisual doctor={topRated[0]} />
      </section>

      <section id="specialties" className="mx-auto max-w-[77.5rem] scroll-mt-24 px-6 pt-8 pb-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className={`${HEADING} max-w-[40rem]`}>{t('landing.specialties.title')}</h2>
          <Link to="/doctors" className="font-semibold">
            {t('landing.specialties.all', { count: specialties.length })}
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
                <span>{t('landing.specialties.doctors', { count: specialty.doctorCount ?? 0 })}</span>
              </span>
              <span>
                <span className="block font-display text-[1.875rem] font-bold tracking-[-0.02em]">
                  {specialtyName(specialty)}
                </span>
                {specialty.description && (
                  <span className="mt-1 line-clamp-2 block text-[0.9375rem] opacity-80">
                    {specialtyDescription(specialty)}
                  </span>
                )}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section id="how" className="mx-auto max-w-[77.5rem] scroll-mt-24 px-6 py-20">
        <h2 className={`${HEADING} mb-12`}>{t('landing.steps.title')}</h2>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(17.5rem,1fr))] gap-10">
          {STEPS.map(([number, step], index) => (
            <div key={number} className="flex flex-col gap-4">
              <div
                className="h-[3px] origin-left animate-grow-x bg-ink rtl:origin-right"
                style={{ animationDelay: `${index * 0.25}s` }}
              />
              <span className="font-display text-7xl leading-none font-extrabold text-ember">{number}</span>
              <h3 className="text-[1.375rem] font-bold">{t(`landing.steps.${step}.title`)}</h3>
              <p className="leading-relaxed text-stone">{t(`landing.steps.${step}.text`)}</p>
            </div>
          ))}
        </div>
      </section>

      {topRated.length > 0 && (
        <section className="mx-auto max-w-[77.5rem] px-6 pt-10 pb-24">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className={HEADING}>{t('landing.top.title')}</h2>
            <Link to="/doctors" className="font-semibold">
              {t('landing.top.all')}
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
                    <span className="block text-sm text-muted">{specialtyName(doctor.specialty)}</span>
                  </span>
                  <span className="font-bold">★ {doctor.rating.toFixed(1)}</span>
                </span>
                {(doctor.clinicName || doctor.location) && (
                  <span className="text-sm text-stone">
                    {joinDetails([doctor.clinicName, doctor.location])}
                  </span>
                )}
                <span className="mt-auto flex items-center justify-between gap-3 border-t border-dashed border-line pt-4">
                  <span className="text-sm">
                    {doctor.nextAvailable ? (
                      <Trans
                        i18nKey="landing.top.nextFree"
                        values={{ when: formatNextAvailable(doctor.nextAvailable) }}
                        components={{ b: <b /> }}
                      />
                    ) : (
                      <b>{formatNextAvailable(null)}</b>
                    )}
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
            <span className="text-sm font-semibold tracking-[0.08em] text-ember uppercase">
              {t('landing.doctors.eyebrow')}
            </span>
            <h2 className="font-display text-[clamp(2.5rem,5vw,4rem)] leading-[0.98] font-bold tracking-[-0.04em]">
              {t('landing.doctors.title')}
            </h2>
            <p className="max-w-[30rem] text-lg leading-relaxed text-mist">
              {t('landing.doctors.description')}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to={doctorCta}
                className="nudge rounded-full bg-ember px-6 py-4 font-bold text-ink hover:text-ink"
              >
                {user ? t('landing.doctors.open') : t('landing.doctors.join')}
              </Link>
              {!user && (
                <Link
                  to="/login"
                  className="rounded-full border border-bone/30 px-6 py-4 font-semibold text-bone hover:text-bone"
                >
                  {t('landing.doctors.signIn')}
                </Link>
              )}
            </div>
          </div>
          <div
            aria-hidden="true"
            className="flex min-w-0 flex-[1_1_30rem] lift flex-col gap-3 rounded-[28px] bg-bone p-6 text-ink"
          >
            <div className="flex items-center justify-between gap-3">
              <b className="text-lg">{t('landing.doctors.today')}</b>
              <span className="rounded-full bg-honey px-3 py-1.5 text-small font-semibold text-honey-ink">
                {t('landing.doctors.waiting')}
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-paper p-3">
              <b className="w-14">09:00</b>
              <span className="flex-1">{t('landing.doctors.review')}</span>
              <span className="rounded-full bg-ink px-2.5 py-1 text-small font-semibold text-bone">
                {t('common.appointmentStatus.completed.label')}
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-ember p-3">
              <b className="w-14">11:00</b>
              <span className="flex-1 font-semibold">{t('landing.doctors.ecg')}</span>
              <span className="rounded-full bg-ink px-2.5 py-1 text-small font-semibold text-bone">
                {t('landing.doctors.inVisit')}
              </span>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-paper p-3">
              <b className="w-14">14:30</b>
              <span className="flex-1">{t('landing.doctors.first')}</span>
              <span className="rounded-full bg-ember-soft px-2.5 py-1 text-small font-semibold text-ember-ink">
                {t('common.appointmentStatus.confirmed.label')}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto flex max-w-[77.5rem] flex-wrap gap-12 px-6 py-24">
        <h2 className={`${HEADING} flex-[1_1_20rem]`}>{t('landing.faq.title')}</h2>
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
