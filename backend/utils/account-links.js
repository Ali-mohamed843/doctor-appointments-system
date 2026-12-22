import { sendPasswordEmail, sendVerificationEmail } from './email.js'
import { issueToken } from './one-time-tokens.js'

export async function sendVerification(user) {
  const token = await issueToken('verify', user._id)
  await sendVerificationEmail(user, token)
}

export async function sendPasswordSetup(user, { hours = 1, ...message }) {
  const token = await issueToken('reset', user._id, hours)
  await sendPasswordEmail(user, token, { ...message, hours })
}
