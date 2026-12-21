import { useCallback, useRef, useState } from 'react'
import { ToastContext } from '@/lib/toast'
import { cn } from '@/lib/cn'
import { AlertIcon, CheckIcon } from './icons'

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const counter = useRef(0)

  const notify = useCallback((message, tone = 'success') => {
    counter.current += 1
    const id = counter.current
    setToasts((current) => [...current, { id, message, tone }])
    setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 3800)
  }, [])

  return (
    <ToastContext value={notify}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex flex-col items-center gap-2 px-4"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold shadow-float',
              toast.tone === 'error' ? 'bg-rose-700 text-white' : 'bg-ink text-white',
            )}
          >
            {toast.tone === 'error' ? (
              <AlertIcon size={18} />
            ) : (
              <CheckIcon size={18} strokeWidth={2.6} className="text-brand-300" />
            )}
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext>
  )
}
