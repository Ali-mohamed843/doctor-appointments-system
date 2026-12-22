import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { daysBetween, formatDayMonthShort, formatDayNumber, today } from '@/lib/dates'
import { CloseIcon } from '@/components/ui'

function describe(period, t) {
  const days = daysBetween(period.from, period.to) + 1
  const from = formatDayMonthShort(period.from)
  const range = period.from === period.to ? from : `${from} – ${formatDayMonthShort(period.to)}`
  return `${range} · ${t('availability.days', { count: days })}`
}

const INPUT =
  'min-h-11 w-full min-w-0 rounded-xl border border-line bg-paper px-3 text-[0.9375rem] outline-none focus:border-ink'

function TimeOffForm({ onAdd }) {
  const { t } = useTranslation()
  const [form, setForm] = useState({ label: '', from: today(), to: today() })
  const badRange = form.to < form.from
  const invalid = !form.label.trim() || !form.from || !form.to || badRange

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (invalid) return
        onAdd({ label: form.label.trim(), from: form.from, to: form.to })
        setForm({ label: '', from: today(), to: today() })
      }}
      className="flex flex-col gap-2.5 rounded-[22px] border-[1.5px] border-dashed border-mist p-4.5"
    >
      <label className="flex flex-col gap-1.5 text-small font-semibold">
        {t('availability.timeOff.label')}
        <input
          value={form.label}
          placeholder={t('availability.timeOff.example')}
          onChange={(event) => setForm({ ...form, label: event.target.value })}
          className={INPUT}
        />
      </label>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10.5rem),1fr))] gap-2.5">
        <label className="flex min-w-0 flex-col gap-1.5 text-small font-semibold">
          {t('availability.timeOff.from')}
          <input
            type="date"
            min={today()}
            value={form.from}
            onChange={(event) => setForm({ ...form, from: event.target.value })}
            className={INPUT}
          />
        </label>
        <label className="flex min-w-0 flex-col gap-1.5 text-small font-semibold">
          {t('availability.timeOff.to')}
          <input
            type="date"
            min={form.from}
            value={form.to}
            aria-invalid={badRange}
            onChange={(event) => setForm({ ...form, to: event.target.value })}
            className={cn(INPUT, badRange && 'border-rose-600')}
          />
        </label>
      </div>
      {badRange && (
        <p className="text-small font-medium text-rose-700">{t('availability.timeOff.badRange')}</p>
      )}
      <button
        type="submit"
        disabled={invalid}
        className="min-h-11 rounded-xl bg-ink text-sm font-semibold text-bone disabled:cursor-not-allowed disabled:opacity-50"
      >
        {t('availability.timeOff.add')}
      </button>
    </form>
  )
}

export default function TimeOffCard({ periods, onChange }) {
  const { t } = useTranslation()

  return (
    <section aria-labelledby="time-off-title" className="flex flex-col gap-3">
      <h2 id="time-off-title" className="text-xl font-bold">
        {t('availability.timeOff.title')}
      </h2>
      {periods.length === 0 && (
        <p className="text-[0.9375rem] text-stone">{t('availability.timeOff.none')}</p>
      )}
      {periods.map((period, index) => {
        const first = index === 0
        return (
          <article
            key={period.id ?? index}
            className={cn(
              'flex animate-slide items-center gap-3.5 rounded-[22px] p-4.5',
              first ? 'bg-ink text-bone' : 'border border-line bg-paper',
            )}
          >
            <span
              className={cn(
                'w-10 shrink-0 text-center font-display text-[2rem] leading-none font-extrabold',
                first && 'text-ember',
              )}
            >
              {formatDayNumber(period.from)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{period.label}</p>
              <p className={cn('text-small', first ? 'text-mist' : 'text-muted')}>{describe(period, t)}</p>
            </div>
            <button
              type="button"
              onClick={() => onChange(periods.filter((_, i) => i !== index))}
              aria-label={t('availability.timeOff.remove', { label: period.label })}
              className={cn(
                'flex size-11 shrink-0 items-center justify-center rounded-xl border',
                first ? 'border-bone/25 hover:bg-bone/10' : 'border-line hover:border-ink',
              )}
            >
              <CloseIcon size={16} />
            </button>
          </article>
        )
      })}
      <TimeOffForm onAdd={(period) => onChange([...periods, period])} />
    </section>
  )
}
