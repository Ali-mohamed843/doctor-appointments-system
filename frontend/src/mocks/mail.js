import { db, nextId } from './db'

export function sendEmail(to, subject, kind, data) {
  db.outbox.unshift({ id: nextId('mail'), to, subject, kind, data, sentAt: new Date().toISOString() })
  db.outbox = db.outbox.slice(0, 40)
}
