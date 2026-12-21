import { sendPasswordEmail, sendVerificationEmail } from './email.js'
import { issueToken } from './one-time-tokens.js'

export async function sendVerification(user) {
  const token = await issueToken('verify', user._id)
  await sendVerificationEmail(user, token)
}

export async function sendPasswordSetup(user, { subject, title, lead, hours = 1 }) {
  const token = await issueToken('reset', user._id, hours)
  await sendPasswordEmail(user, token, { subject, title, lead, hours })
}
