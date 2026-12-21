import { DAY_NAMES, WEEK_ORDER } from '@/lib/schedule'

export function summarizeWorkingDays(names = []) {
  const working = new Set(names)
  const runs = []
  let current = []
  WEEK_ORDER.forEach((index) => {
    if (working.has(DAY_NAMES[index])) {
      current.push(DAY_NAMES[index].slice(0, 3))
    } else if (current.length) {
      runs.push(current)
      current = []
    }
  })
  if (current.length) runs.push(current)
  return runs.map((run) => (run.length > 2 ? `${run[0]}–${run.at(-1)}` : run.join(', '))).join(', ')
}
