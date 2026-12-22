import { mock } from 'node:test'

export async function captureEmails() {
  Object.assign(process.env, {
    NODE_ENV: 'test',
    JWT_ACCESS_SECRET: 'test-access-secret-0123456789abcdef0123456789',
    JWT_REFRESH_SECRET: 'test-refresh-secret-0123456789abcdef012345678',
    CLIENT_URL: 'https://careslot.test',
    SMTP_HOST: 'smtp.careslot.test',
  })
  const { mailer } = await import('../../config/mailer.js')
  const sent = []
  mock.method(mailer, 'sendMail', async (message) => sent.push(message))
  const emails = await import('../../utils/email.js')
  return { emails, last: () => sent.at(-1), sent }
}

export function visit(overrides = {}) {
  return {
    date: '2026-12-22',
    startTime: '10:30',
    endTime: '11:00',
    status: 'pending',
    doctorNote: '',
    doctor: {
      firstName: 'Nour',
      lastName: 'Hassan',
      specialty: { name: 'Cardiology' },
      location: 'Nasr City, Cairo',
    },
    patient: { firstName: 'Ali', email: 'ali@careslot.test' },
    ...overrides,
  }
}
