export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const SLOT_LENGTHS = [15, 30, 45, 60]

export function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function toTime(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

export function addMinutes(time, minutes) {
  return toTime(toMinutes(time) + minutes)
}

export function slotStarts(ranges, slotMinutes) {
  return ranges.flatMap(({ start, end }) => {
    const starts = []
    for (let cursor = toMinutes(start); cursor + slotMinutes <= toMinutes(end); cursor += slotMinutes) {
      starts.push(toTime(cursor))
    }
    return starts
  })
}

export function findRangeProblem(ranges) {
  const sorted = [...ranges].sort((a, b) => toMinutes(a.start) - toMinutes(b.start))
  for (let index = 0; index < sorted.length; index += 1) {
    const range = sorted[index]
    if (toMinutes(range.end) <= toMinutes(range.start)) return 'Each range must end after it starts'
    const next = sorted[index + 1]
    if (next && toMinutes(next.start) < toMinutes(range.end)) {
      return 'Time ranges on the same day cannot overlap'
    }
  }
  return null
}

export function defaultWeek() {
  return [0, 1, 2, 3, 4, 5, 6].map((day) => ({
    day,
    enabled: false,
    ranges: [{ start: '09:00', end: '13:00' }],
  }))
}
