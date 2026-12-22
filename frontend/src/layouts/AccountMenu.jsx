import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { useLogoutMutation } from '@/features/auth/authApi'
import { initials } from '@/lib/people'
import { LogoutIcon, UserIcon } from '@/components/ui'

export default function AccountMenu({ user }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const boxRef = useRef(null)
  const [logout, { isLoading }] = useLogoutMutation()
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return undefined
    const close = (event) => {
      if (event.type === 'keydown' ? event.key === 'Escape' : !boxRef.current?.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t('common.nav.account')}
        className="flex items-center gap-2.5 rounded-full border border-line bg-paper py-1.5 ps-1.5 pe-3.5 text-[0.9375rem] font-semibold transition hover:border-ink"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-ink text-small text-bone">
          {initials(user)}
        </span>
        {user.firstName}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute end-0 mt-2 flex w-56 animate-rise flex-col gap-1 rounded-[20px] border border-line bg-paper p-2 shadow-float"
        >
          <p dir="ltr" className="truncate px-3 pt-1.5 pb-2 text-small text-muted rtl:text-right">
            {user.email}
          </p>
          <Link
            role="menuitem"
            to="/profile"
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center gap-3 rounded-xl px-3 font-semibold hover:bg-sand"
          >
            <UserIcon size={18} />
            {t('common.nav.profile')}
          </Link>
          <button
            role="menuitem"
            type="button"
            onClick={handleLogout}
            disabled={isLoading}
            className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-start font-semibold hover:bg-sand hover:text-ember-deep"
          >
            <LogoutIcon size={18} />
            {t('common.actions.logOut')}
          </button>
        </div>
      )}
    </div>
  )
}
