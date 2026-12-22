import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { CloseIcon } from './icons'

export default function Modal({ open, onClose, title, description, children }) {
  const { t } = useTranslation()
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => event.target === dialogRef.current && onClose()}
      aria-labelledby="modal-title"
      className="m-auto w-[min(92vw,32rem)] rounded-panel border border-line bg-paper p-0 text-ink shadow-float backdrop:bg-ink/50 backdrop:backdrop-blur-sm"
    >
      {open && (
        <div className="flex flex-col gap-5 p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="modal-title" className="font-display text-[1.75rem] leading-tight font-bold">
                {title}
              </h2>
              {description && <p className="mt-1.5 text-[0.9375rem] text-stone">{description}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t('common.actions.close')}
              className="flex size-10 items-center justify-center rounded-xl border border-line text-ink hover:border-ink"
            >
              <CloseIcon size={18} />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}
