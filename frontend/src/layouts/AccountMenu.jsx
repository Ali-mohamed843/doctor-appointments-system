import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useLogoutMutation } from '@/features/auth/authApi'
import { initials } from '@/lib/people'
import { LogoutIcon, UserIcon } from '@/components/ui'

export default function AccountMenu({ user }) {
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
        aria-label="Your account"
        className="flex items-center gap-2.5 rounded-full border border-line bg-paper py-1.5 pr-3.5 pl-1.5 text-[0.9375rem] font-semibold transition hover:border-ink"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-ink text-small text-bone">
          {initials(user)}
        </span>
        {user.firstName}
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 flex w-56 animate-rise flex-col gap-1 rounded-[20px] border border-line bg-paper p-2 shadow-float"
        >
          <p className="truncate px-3 pt-1.5 pb-2 text-small text-muted">{user.email}</p>
          <Link
            role="menuitem"
            to="/profile"
            onClick={() => setOpen(false)}
            className="flex min-h-11 items-center gap-3 rounded-xl px-3 font-semibold hover:bg-sand"
          >
            <UserIcon size={18} />
            My profile
          </Link>
          <button
            role="menuitem"
            type="button"
            onClick={handleLogout}
            disabled={isLoading}
            className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-left font-semibold hover:bg-sand hover:text-ember-deep"
          >
            <LogoutIcon size={18} />
            Log out
          </button>
        </div>
      )}
    </div>
  )
}
