import i18n from '@/i18n'
import { formatWeekday } from '@/lib/dates'
import { DAY_NAMES, WEEK_ORDER } from '@/lib/schedule'

export function summarizeWorkingDays(names = []) {
  const comma = i18n.t('common.comma')
  const working = new Set(names)
  const runs = []
  let current = []
  WEEK_ORDER.forEach((index) => {
    if (working.has(DAY_NAMES[index])) {
      current.push(formatWeekday(index, 'short'))
    } else if (current.length) {
      runs.push(current)
      current = []
    }
  })
  if (current.length) runs.push(current)
  return runs.map((run) => (run.length > 2 ? `${run[0]}–${run.at(-1)}` : run.join(comma))).join(comma)
}
