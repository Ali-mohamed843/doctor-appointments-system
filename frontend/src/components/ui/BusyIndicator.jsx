import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigation } from 'react-router'
import { selectBusy } from '@/lib/busy'
import { cn } from '@/lib/cn'
import Spinner from './Spinner'

const SHOW_AFTER_MS = 150
const STAY_AT_LEAST_MS = 400

const LABELS = {
  loading: 'Loading…',
  saving: 'Saving…',
}

export default function BusyIndicator() {
  const requestState = useSelector(selectBusy)
  const navigation = useNavigation()
  const busy = requestState ?? (navigation.state === 'idle' ? null : 'loading')
  const [shown, setShown] = useState(null)

  useEffect(() => {
    if (busy) {
      const timer = setTimeout(() => setShown({ kind: busy, at: Date.now() }), shown ? 0 : SHOW_AFTER_MS)
      return () => clearTimeout(timer)
    }
    if (!shown) return undefined
    const wait = Math.max(0, STAY_AT_LEAST_MS - (Date.now() - shown.at))
    const timer = setTimeout(() => setShown(null), wait)
    return () => clearTimeout(timer)
  }, [busy, shown])

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-0 z-[60]">
      <div
        className={cn(
          'h-[3px] origin-left bg-ember transition-transform duration-500 ease-out',
          shown ? 'scale-x-100 animate-pulse' : 'scale-x-0',
        )}
      />
      {shown && (
        <div className="absolute top-4 right-4 flex animate-rise items-center gap-2.5 rounded-full bg-ink py-2 pr-4 pl-2.5 text-sm font-semibold text-bone shadow-float">
          <Spinner size={20} label={LABELS[shown.kind]} className="text-bone" />
          {LABELS[shown.kind]}
        </div>
      )}
    </div>
  )
}
