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
              'pointer-events-auto flex max-w-md animate-rise items-center gap-3 rounded-[20px] px-4.5 py-3.5 text-[0.9375rem] font-semibold shadow-float',
              toast.tone === 'error' ? 'bg-rose-800 text-bone' : 'bg-ember text-ink',
            )}
          >
            {toast.tone === 'error' ? (
              <AlertIcon size={18} />
            ) : (
              <span className="flex size-7 items-center justify-center rounded-full bg-ink text-ember">
                <CheckIcon size={15} strokeWidth={3} />
              </span>
            )}
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext>
  )
}
