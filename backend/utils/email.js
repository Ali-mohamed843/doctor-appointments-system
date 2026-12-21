import { CLIENT_URL, MAIL_FROM } from '../config/env.js'
import { mailer } from '../config/mailer.js'
import { formatLongDate } from './dates.js'
import { appointmentEmail, escapeHtml, layout, linkEmail } from './email-templates.js'

const APP_URL = CLIENT_URL.split(',')[0].trim().replace(/\/$/, '')

async function deliver(to, subject, html) {
  if (!mailer) {
    console.warn(`Email is not configured, so "${subject}" was not sent. Set SMTP_HOST to send emails.`)
    return
  }
  try {
    await mailer.sendMail({ from: MAIL_FROM, to, subject, html })
  } catch (error) {
    console.error(`Could not send "${subject}" email: ${error.message}`)
  }
}

export function sendVerificationEmail(user, token) {
  return deliver(
    user.email,
    'Confirm your CareSlot account',
    linkEmail({
      name: user.firstName,
      title: 'Confirm your email',
      lead: `confirm your email to activate your ${user.role} account.`,
      action: 'Confirm email',
      href: `${APP_URL}/verify-email?token=${token}`,
      note: 'This link expires in 24 hours. If you did not sign up, you can ignore this email.',
    }),
  )
}

export function sendPasswordEmail(user, token, { subject, title, lead, hours }) {
  return deliver(
    user.email,
    subject,
    linkEmail({
      name: user.firstName,
      title,
      lead,
      action: 'Set password',
      href: `${APP_URL}/reset-password?token=${token}`,
      note: `This link expires in ${hours === 1 ? '1 hour' : `${hours} hours`}. If you did not ask for it, you can ignore this email.`,
    }),
  )
}

export function sendDoctorApprovedEmail(user) {
  return deliver(
    user.email,
    'Your CareSlot profile is live',
    layout({
      title: 'Your profile is live',
      lead: `Hi ${escapeHtml(user.firstName)}, an admin approved your profile. Patients can now book you. Set your weekly hours so they can see open times.`,
      body: `<a href="${escapeHtml(`${APP_URL}/doctor/availability`)}" style="display:block;text-align:center;padding:15px;border-radius:14px;background:#0F766E;color:#fff;font-weight:700;text-decoration:none">Set my availability</a>`,
    }),
  )
}

const APPOINTMENT_EMAILS = {
  booked: {
    subject: 'Your appointment is booked',
    lead: (patient, doctor) =>
      `Hi ${patient}, your request with ${doctor} has been received. We'll email you again the moment the doctor confirms.`,
  },
  rescheduled: {
    subject: 'Your appointment was rescheduled',
    lead: (patient, doctor) =>
      `Hi ${patient}, your visit with ${doctor} has a new time. The doctor will confirm it shortly.`,
  },
  confirmed: {
    subject: 'Your appointment is confirmed',
    lead: (patient, doctor) => `Hi ${patient}, ${doctor} confirmed your visit.`,
  },
  declined: {
    subject: 'Your appointment request was declined',
    lead: (patient, doctor) =>
      `Hi ${patient}, ${doctor} could not take this request. Please pick another time.`,
  },
}

export function sendAppointmentEmail(kind, view, windowHours) {
  if (!view.patient.email) return Promise.resolve()
  const template = APPOINTMENT_EMAILS[kind]
  const patient = escapeHtml(view.patient.firstName)
  const doctor = escapeHtml(`Dr. ${view.doctor.firstName} ${view.doctor.lastName}`)
  return deliver(
    view.patient.email,
    template.subject,
    appointmentEmail({
      title: template.subject,
      lead: template.lead(patient, doctor),
      view: { ...view, longDate: formatLongDate(view.date) },
      href: `${APP_URL}/appointments`,
      windowHours,
    }),
  )
}
