import { cn } from '@/lib/cn'
import { DAY_NAMES, countSlots, findRangeProblem, toMinutes, toTime } from '@/lib/schedule'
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
        className="cursor-pointer appearance-none bg-transparent px-1 text-sm font-semibold text-ink outline-none focus-visible:rounded focus-visible:ring-2 focus-visible:ring-ember"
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

function Timeline({ ranges, scale, closed }) {
  const span = scale.to - scale.from
  const position = (time) =>
    `${((Math.min(Math.max(toMinutes(time), scale.from), scale.to) - scale.from) / span) * 100}%`

  return (
    <div className="relative h-8 min-w-0 flex-1 overflow-hidden rounded-[10px] bg-bone">
      {closed ? (
        <span className="absolute inset-0 flex items-center pl-3 text-small text-muted">Closed</span>
      ) : (
        ranges.map((range, index) => {
          const left = position(range.start)
          const right = position(range.end)
          return (
            <span
              key={index}
              className="absolute top-1 bottom-1 flex origin-left animate-grow-x items-center overflow-hidden rounded-lg bg-ink pl-2.5 text-xs font-semibold whitespace-nowrap text-bone"
              style={{ left, width: `calc(${right} - ${left})` }}
            >
              {range.start}–{range.end}
            </span>
          )
        })
      )}
    </div>
  )
}

export default function DayRow({ day, slotMinutes, scale, onChange }) {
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
    <div className="flex flex-col gap-2.5 border-t border-sand py-3">
      <div className="flex min-h-13 items-center gap-4">
        <Switch
          checked={day.enabled}
          onChange={(enabled) => onChange({ ...day, enabled })}
          label={`${name} open`}
        />
        <span className={cn('w-22 shrink-0 font-bold', !day.enabled && 'text-muted')}>{name}</span>
        <Timeline ranges={day.ranges} scale={scale} closed={!day.enabled} />
        <span className="hidden w-16 shrink-0 text-right text-small font-semibold text-stone sm:block">
          {day.enabled ? `${problem ? '—' : countSlots(day.ranges, slotMinutes)} slots` : ''}
        </span>
      </div>
      {day.enabled && (
        <div className="flex flex-wrap items-center gap-2 pl-0 sm:pl-[10.5rem]">
          {day.ranges.map((range, index) => (
            <span
              key={index}
              className="flex items-center gap-1 rounded-xl border border-line bg-bone py-1 pr-1 pl-2.5"
            >
              <TimeInput
                label={`${name} range ${index + 1} start`}
                value={range.start}
                onChange={(value) => updateRange(index, 'start', value)}
              />
              <span className="text-muted">–</span>
              <TimeInput
                label={`${name} range ${index + 1} end`}
                value={range.end}
                onChange={(value) => updateRange(index, 'end', value)}
              />
              <button
                type="button"
                onClick={() => removeRange(index)}
                aria-label={`Remove ${name} range ${index + 1}`}
                className="flex size-7 items-center justify-center rounded-lg text-stone hover:bg-sand hover:text-ink"
              >
                <CloseIcon size={14} strokeWidth={2.6} />
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={addRange}
            className="min-h-9 rounded-xl border-[1.5px] border-dashed border-mist px-3 text-sm font-semibold text-ink hover:border-ink"
          >
            + Add hours
          </button>
        </div>
      )}
      {problem && <p className="text-small font-medium text-rose-700 sm:pl-[10.5rem]">{problem}</p>}
      {day.enabled && !day.ranges.length && (
        <p className="text-small font-medium text-rose-700 sm:pl-[10.5rem]">
          Add at least one time range or turn the day off
        </p>
      )}
    </div>
  )
}
