import { CalendarIcon, CheckIcon } from '@/components/ui'

const DAYS = [
  ['Mon', 14],
  ['Tue', 15],
  ['Wed', 16],
  ['Thu', 17],
  ['Fri', 18],
]

const SLOTS = [
  { time: '09:00', state: 'taken' },
  { time: '09:30', state: 'open' },
  { time: '10:30', state: 'selected' },
  { time: '11:00', state: 'open' },
  { time: '12:30', state: 'open' },
]

const SLOT_STYLES = {
  taken: 'border border-slate-200 text-slate-400 line-through',
  open: 'border border-slate-200',
  selected: 'border-2 border-brand-700 bg-brand-50 font-bold text-brand-700',
}

export default function HeroVisual() {
  return (
    <div aria-hidden="true" className="relative h-[33.75rem] min-w-0 flex-[1_1_28rem]">
      <div className="absolute inset-y-0 right-0 left-10 overflow-hidden rounded-[2.25rem] bg-mint">
        <svg width="100%" height="100%" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice">
          <circle cx="340" cy="60" r="120" fill="var(--color-mint-deep)" />
          <circle cx="40" cy="380" r="90" fill="var(--color-peach)" />
          <path
            d="M0 250 Q100 210 200 250 T400 240"
            fill="none"
            stroke="var(--color-mint-line)"
            strokeWidth="2"
          />
        </svg>
      </div>

      <div className="absolute top-11 right-10 left-21 flex animate-floaty flex-col gap-4.5 rounded-3xl bg-white p-5.5 shadow-float motion-reduce:animate-none">
        <div className="flex items-center gap-3.5">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-peach text-xl font-extrabold text-orange-800">
            NH
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[1.0625rem] font-bold">Dr. Nour Hassan</p>
            <p className="text-sm text-slate-500">Cardiologist · 12 yrs experience</p>
          </div>
          <span className="rounded-[10px] bg-amber-100 px-2.5 py-1.5 text-small font-bold text-amber-800">
            ★ 4.9
          </span>
        </div>
        <div className="grid grid-cols-5 gap-2 text-center">
          {DAYS.map(([day, date], index) => (
            <div
              key={day}
              className={
                index === 1
                  ? 'rounded-field bg-brand-700 py-2.5 text-white'
                  : 'rounded-field bg-slate-100 py-2.5'
              }
            >
              <p className={index === 1 ? 'text-xs opacity-85' : 'text-xs text-slate-500'}>{day}</p>
              <p className="font-bold">{date}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {SLOTS.map((slot) => (
            <span
              key={slot.time}
              className={`rounded-control px-3.5 py-2 text-sm font-semibold ${SLOT_STYLES[slot.state]}`}
            >
              {slot.time}
            </span>
          ))}
        </div>
      </div>

      <div className="absolute bottom-24 left-0 flex w-72 items-center gap-3.5 rounded-[1.25rem] bg-white px-4.5 py-4 shadow-float">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-field bg-brand-100 text-brand-700">
          <CheckIcon size={22} strokeWidth={2.6} />
        </span>
        <div>
          <p className="text-[0.9375rem] font-bold">Appointment confirmed</p>
          <p className="text-small text-slate-500">Tue 15 · 10:30 · email sent</p>
        </div>
      </div>

      <div className="absolute right-5 bottom-8 flex items-center gap-3 rounded-[1.125rem] bg-ink px-4.5 py-3.5 text-white shadow-float">
        <CalendarIcon size={22} className="text-brand-300" />
        <div>
          <p className="text-xs text-slate-300">Next visit</p>
          <p className="text-[0.9375rem] font-bold">in 2 days</p>
        </div>
      </div>
    </div>
  )
}
