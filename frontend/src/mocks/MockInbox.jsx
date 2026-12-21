import { useEffect, useState } from 'react'
import { cn } from '@/lib/cn'
import { formatLongDate } from '@/lib/dates'
import { doctorName, fullName } from '@/lib/people'
import { CloseIcon, MailIcon } from '@/components/ui'
import { DEMO_ACCOUNTS, DEMO_PASSWORD, db, resetDatabase } from './db'

function EmailBody({ mail }) {
  const { kind, data } = mail
  if (kind === 'verify' || kind === 'reset') {
    return (
      <div className="flex flex-col gap-3 text-sm text-slate-600">
        <p>Hi {data.name},</p>
        <p>
          {kind === 'verify'
            ? `Confirm your email to activate your ${data.role} account.`
            : 'Use the button below to choose your password.'}
        </p>
        <a
          href={data.link}
          className="self-start rounded-field bg-brand-700 px-4 py-2.5 font-bold text-white hover:text-white"
        >
          {kind === 'verify' ? 'Confirm email' : 'Set password'}
        </a>
      </div>
    )
  }
  if (kind === 'approved') {
    return (
      <p className="text-sm text-slate-600">
        Hi {data.name}, an admin approved your profile. Patients can now book you.
      </p>
    )
  }
  const rows = [
    ['Doctor', `${doctorName(data.doctor)} · ${data.doctor.specialty?.name ?? ''}`],
    ['Date', formatLongDate(data.date)],
    ['Time', `${data.startTime} – ${data.endTime}`],
    ['Location', data.doctor.location || '—'],
  ]
  const lead = {
    booking: `Hi ${data.patient.firstName}, your request with ${doctorName(data.doctor)} has been received. We'll email you again the moment the doctor confirms.`,
    confirmed: `Hi ${data.patient.firstName}, ${doctorName(data.doctor)} confirmed your visit.`,
    declined: `Hi ${data.patient.firstName}, ${doctorName(data.doctor)} could not take this request. Please pick another time.`,
  }[kind]
  return (
    <div className="flex flex-col gap-4 text-sm">
      <p className="text-slate-600">{lead}</p>
      <dl className="overflow-hidden rounded-2xl border border-slate-200">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="flex justify-between gap-4 border-b border-slate-100 px-4 py-3 last:border-0"
          >
            <dt className="text-slate-500">{label}</dt>
            <dd className="text-right font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      {data.doctorNote && (
        <p className="rounded-xl bg-canvas px-3 py-2 text-slate-700">Doctor&apos;s note: {data.doctorNote}</p>
      )}
      <p className="text-xs text-slate-500">To: {fullName(data.patient)}</p>
    </div>
  )
}

export default function MockInbox() {
  const [open, setOpen] = useState(false)
  const [mails, setMails] = useState(() => [...db.outbox])
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    const sync = () => setMails([...db.outbox])
    window.addEventListener('careslot:mock-db', sync)
    return () => window.removeEventListener('careslot:mock-db', sync)
  }, [])

  const current = mails.find((mail) => mail.id === selected)

  return (
    <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3">
      {open && (
        <div className="flex max-h-[70vh] w-[min(92vw,24rem)] flex-col overflow-hidden rounded-panel border border-slate-200 bg-white shadow-float">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
            <p className="font-extrabold">Demo inbox</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close inbox"
              className="text-slate-500"
            >
              <CloseIcon size={18} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {current ? (
              <div className="flex flex-col gap-4 p-5">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="self-start text-sm font-bold text-brand-700"
                >
                  ← All emails
                </button>
                <div>
                  <p className="text-xs text-slate-500">To {current.to}</p>
                  <p className="text-lg font-extrabold">{current.subject}</p>
                </div>
                <EmailBody mail={current} />
              </div>
            ) : (
              <>
                {mails.length === 0 && <p className="p-5 text-sm text-slate-500">No emails sent yet.</p>}
                {mails.map((mail) => (
                  <button
                    key={mail.id}
                    type="button"
                    onClick={() => setSelected(mail.id)}
                    className="flex w-full flex-col gap-0.5 border-b border-slate-100 px-5 py-3 text-left hover:bg-slate-50"
                  >
                    <span className="text-sm font-bold">{mail.subject}</span>
                    <span className="text-xs text-slate-500">{mail.to}</span>
                  </button>
                ))}
              </>
            )}
          </div>
          <div className="flex flex-col gap-2 border-t border-slate-200 bg-canvas px-5 py-3.5 text-xs text-slate-600">
            <p className="font-bold text-ink">Demo accounts · password {DEMO_PASSWORD}</p>
            {DEMO_ACCOUNTS.map((account) => (
              <p key={account.email}>
                {account.role}: {account.email}
              </p>
            ))}
            <button type="button" onClick={resetDatabase} className="self-start font-bold text-rose-700">
              Reset demo data
            </button>
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={cn(
          'flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold shadow-float',
          open ? 'bg-white text-ink' : 'bg-ink text-white',
        )}
      >
        <MailIcon size={18} />
        Demo inbox
        {mails.length > 0 && (
          <span className="rounded-full bg-brand-500 px-2 text-xs text-white">{mails.length}</span>
        )}
      </button>
    </div>
  )
}
