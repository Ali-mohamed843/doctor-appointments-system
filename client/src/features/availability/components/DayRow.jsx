import { cn } from '@/lib/cn'
import { DAY_NAMES, countSlots, findRangeProblem, toTime } from '@/lib/schedule'
import { CloseIcon, Switch } from '@/components/ui'

const TIME_OPTIONS = Array.from({ length: (24 * 60) / 15 }, (_, index) => toTime(index * 15))

function TimeInput({ label, value, onChange }) {
  const options = TIME_OPTIONS.includes(value) ? TIME_OPTIONS : [...TIME_OPTIONS, value].sort()
  return (
    <label className="flex items-center">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="cursor-pointer appearance-none bg-transparent px-1 text-sm font-bold text-brand-800 outline-none focus-visible:rounded focus-visible:ring-2 focus-visible:ring-brand-300"
      >
        {options.map((time) => (
          <option key={time} value={time}>
            {time}
          </option>
        ))}
      </select>
    </label>
  )
}

export default function DayRow({ day, slotMinutes, onChange }) {
  const name = DAY_NAMES[day.day]
  const problem = day.enabled ? findRangeProblem(day.ranges) : null

  const updateRange = (index, key, value) =>
    onChange({
      ...day,
      ranges: day.ranges.map((range, i) => (i === index ? { ...range, [key]: value } : range)),
    })

  const removeRange = (index) => onChange({ ...day, ranges: day.ranges.filter((_, i) => i !== index) })

  const addRange = () => {
    const lastEnd = day.ranges.at(-1)?.end ?? '08:00'
    const [hours] = lastEnd.split(':').map(Number)
    const start = `${String(Math.min(hours + 1, 21)).padStart(2, '0')}:00`
    const end = `${String(Math.min(hours + 3, 23)).padStart(2, '0')}:00`
    onChange({ ...day, enabled: true, ranges: [...day.ranges, { start, end }] })
  }

  return (
    <div className="flex flex-col gap-2 border-b border-slate-100 py-4 last:border-0">
      <div className="flex flex-wrap items-center gap-4">
        <Switch
          checked={day.enabled}
          onChange={(enabled) => onChange({ ...day, enabled })}
          label={`${name} available`}
        />
        <span className={cn('w-27 text-[0.9375rem] font-bold', !day.enabled && 'text-slate-500')}>
          {name}
        </span>
        {day.enabled ? (
          <>
            <div className="flex flex-[1_1_16rem] flex-wrap items-center gap-2">
              {day.ranges.map((range, index) => (
                <span
                  key={index}
                  className="flex items-center gap-1 rounded-control border border-brand-200 bg-brand-50 py-1.5 pr-1.5 pl-3"
                >
                  <TimeInput
                    label={`${name} range ${index + 1} start`}
                    value={range.start}
                    onChange={(value) => updateRange(index, 'start', value)}
                  />
                  <span className="text-brand-800">–</span>
                  <TimeInput
                    label={`${name} range ${index + 1} end`}
                    value={range.end}
                    onChange={(value) => updateRange(index, 'end', value)}
                  />
                  <button
                    type="button"
                    onClick={() => removeRange(index)}
                    aria-label={`Remove ${name} range ${index + 1}`}
                    className="flex size-7 items-center justify-center rounded-lg text-brand-800 hover:bg-brand-100"
                  >
                    <CloseIcon size={14} strokeWidth={2.6} />
                  </button>
                </span>
              ))}
              <button
                type="button"
                onClick={addRange}
                className="min-h-10 rounded-control border border-dashed border-brand-300 px-3 text-sm font-bold text-brand-700 hover:bg-brand-50"
              >
                + Add hours
              </button>
            </div>
            <span className="text-small font-semibold text-slate-600">
              {problem ? '—' : countSlots(day.ranges, slotMinutes)} slots
            </span>
          </>
        ) : (
          <span className="flex-1 text-sm text-slate-500">Unavailable</span>
        )}
      </div>
      {problem && <p className="pl-16 text-small font-medium text-rose-700">{problem}</p>}
      {day.enabled && !day.ranges.length && (
        <p className="pl-16 text-small font-medium text-rose-700">
          Add at least one time range or turn the day off
        </p>
      )}
    </div>
  )
}
