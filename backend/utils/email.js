import { CLIENT_URL, MAIL_FROM } from '../config/env.js'
import { mailer } from '../config/mailer.js'
import { accountEmail, appointmentEmail } from './email-templates.js'

const APP_URL = CLIENT_URL.split(',')[0].trim().replace(/\/$/, '')

async function deliver(to, subject, { html, text }) {
  if (!mailer) {
    console.warn(`Email is not configured, so "${subject}" was not sent. Set SMTP_HOST to send emails.`)
    return
  }
  try {
    await mailer.sendMail({ from: MAIL_FROM, to, subject, html, text })
  } catch (error) {
    console.error(`Could not send "${subject}" email: ${error.message}`)
  }
}

export function sendVerificationEmail(user, token) {
  return deliver(
    user.email,
    'Confirm your CareSlot account',
    accountEmail({
      title: 'Confirm your',
      accent: 'email.',
      lead: `Hi ${user.firstName}, confirm your email to activate your ${user.role} account.`,
      action: 'Confirm email',
      href: `${APP_URL}/verify-email?token=${token}`,
      note: 'This link expires in 24 hours. If you did not sign up, you can ignore this email.',
    }),
  )
}

export function sendPasswordEmail(user, token, { subject, title, accent, lead, hours }) {
  return deliver(
    user.email,
    subject,
    accountEmail({
      title,
      accent,
      lead: `Hi ${user.firstName}, ${lead}`,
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
    accountEmail({
      title: 'Your profile is',
      accent: 'live.',
      lead: `Hi ${user.firstName}, an admin approved your profile. Patients can now book you. Set your weekly hours so they can see open times.`,
      action: 'Set my availability',
      href: `${APP_URL}/doctor/availability`,
    }),
  )
}

const VIEW_VISIT = { action: 'View my visit', path: '/appointments' }

const APPOINTMENT_EMAILS = {
  booked: {
    subject: 'Your appointment is booked',
    title: 'We got your request.',
    message: (doctor) => `your request is with ${doctor}. We'll email you as soon as the doctor confirms.`,
    ...VIEW_VISIT,
  },
  rescheduled: {
    subject: 'Your appointment was rescheduled',
    title: 'Your visit has a new time.',
    message: (doctor) => `your visit with ${doctor} has moved. The doctor will confirm the new time shortly.`,
    ...VIEW_VISIT,
  },
  confirmed: {
    subject: 'Your appointment is confirmed',
    title: "You're booked.",
    message: (doctor) => `${doctor} confirmed your visit. See you there.`,
    ...VIEW_VISIT,
  },
  declined: {
    subject: 'Your appointment request was declined',
    title: "This time didn't work.",
    message: (doctor) => `${doctor} couldn't take this request. Other times are open to book.`,
    action: 'Pick another time',
    path: '/doctors',
  },
}

export function sendAppointmentEmail(kind, view, windowHours) {
  if (!view.patient.email) return Promise.resolve()
  const { subject, title, message, action, path } = APPOINTMENT_EMAILS[kind]
  const doctorName = `Dr. ${view.doctor.firstName} ${view.doctor.lastName}`
  return deliver(
    view.patient.email,
    subject,
    appointmentEmail({
      title,
      lead: `Hi ${view.patient.firstName}, ${message(doctorName)}`,
      action,
      href: `${APP_URL}${path}`,
      view,
      doctorName,
      windowHours,
    }),
  )
}
