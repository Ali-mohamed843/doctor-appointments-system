import assert from 'node:assert/strict'
import { before, describe, test } from 'node:test'
import { captureEmails, visit } from './helpers/emails.js'

const patient = { firstName: 'Ali', email: 'ali@careslot.test', role: 'patient' }

let emails
let last
let sent

before(async () => {
  ;({ emails, last, sent } = await captureEmails())
})

describe('account emails', () => {
  test('the confirmation email links to the verify page', async () => {
    await emails.sendVerificationEmail(patient, 'abc123')
    assert.equal(last().to, patient.email)
    assert.equal(last().subject, 'Confirm your CareSlot account')
    assert.match(last().html, /href="https:\/\/careslot\.test\/verify-email\?token=abc123"/)
    assert.match(last().html, /activate your patient account/)
  })

  test('the password email shows how long the link lasts', async () => {
    const message = { subject: 'Reset', title: 'Choose a new', accent: 'password.', lead: 'set it.' }
    await emails.sendPasswordEmail(patient, 'abc123', { ...message, hours: 1 })
    assert.match(last().html, /href="https:\/\/careslot\.test\/reset-password\?token=abc123"/)
    assert.match(last().html, /expires in 1 hour\./)
    await emails.sendPasswordEmail(patient, 'abc123', { ...message, hours: 72 })
    assert.match(last().html, /expires in 72 hours\./)
  })

  test('the approval email links to the availability page', async () => {
    await emails.sendDoctorApprovedEmail({ firstName: 'Nour', email: 'nour@careslot.test' })
    assert.match(last().html, /href="https:\/\/careslot\.test\/doctor\/availability"/)
  })
})

describe('every email', () => {
  test('has a plain text version with the same link and no hidden text', async () => {
    const start = sent.length
    await emails.sendVerificationEmail(patient, 'abc123')
    await emails.sendDoctorApprovedEmail(patient)
    for (const kind of ['booked', 'rescheduled', 'confirmed', 'declined']) {
      await emails.sendAppointmentEmail(kind, visit({ doctorNote: 'Bring your ECG' }), 24)
    }
    for (const { html, text } of sent.slice(start)) {
      const [, link] = html.match(/<a href="([^"]+)"/)
      assert.ok(text.includes(link), link)
      assert.doesNotMatch(text, /<[a-z]|&[a-z]+;|undefined|null|false/)
      assert.doesNotMatch(html, /display:none/)
    }
  })

  test('the plain text visit email has the full details', async () => {
    await emails.sendAppointmentEmail(
      'confirmed',
      visit({ status: 'confirmed', doctorNote: 'Bring your ECG' }),
      24,
    )
    for (const line of ['Doctor: Dr. Nour Hassan', 'Time: 10:30 - 11:00', 'Bring your ECG']) {
      assert.ok(last().text.includes(line), line)
    }
  })
})

describe('visit emails', () => {
  test('a confirmed visit shows the doctor, date, time and place', async () => {
    await emails.sendAppointmentEmail('confirmed', visit({ status: 'confirmed' }), 24)
    const { html, subject } = last()
    assert.equal(subject, 'Your appointment is confirmed')
    for (const text of ['Dr. Nour Hassan', 'Cardiology', 'TUE', '10:30 &ndash; 11:00', 'Nasr City, Cairo']) {
      assert.ok(html.includes(text), text)
    }
    assert.match(html, /Tuesday,? 22 December 2026/)
    assert.match(html, /up to 24 hours before/)
    assert.match(html, /href="https:\/\/careslot\.test\/appointments"/)
  })

  test('new and moved visits say they are waiting for the doctor', async () => {
    for (const kind of ['booked', 'rescheduled']) {
      await emails.sendAppointmentEmail(kind, visit(), 24)
      assert.match(last().html, /Waiting for the doctor/)
    }
  })

  test('a declined visit offers other times and no change note', async () => {
    await emails.sendAppointmentEmail('declined', visit({ status: 'cancelled' }), 24)
    assert.match(last().html, /href="https:\/\/careslot\.test\/doctors"/)
    assert.match(last().html, /line-through/)
    assert.doesNotMatch(last().html, /Need to change plans/)
  })

  test('missing details are left out', async () => {
    const doctor = { firstName: 'Nour', lastName: 'Hassan', specialty: null, location: '' }
    await emails.sendAppointmentEmail('booked', visit({ doctor }), 24)
    assert.doesNotMatch(last().html, /Specialty|Location|Note from your doctor|undefined|null/)
  })

  test('names and notes cannot add HTML to the email', async () => {
    const attack = '<img src=x onerror=alert(1)>'
    await emails.sendAppointmentEmail(
      'confirmed',
      visit({
        status: 'confirmed',
        doctorNote: attack,
        doctor: { firstName: attack, lastName: attack, specialty: { name: attack }, location: attack },
        patient: { firstName: attack, email: 'ali@careslot.test' },
      }),
      24,
    )
    assert.ok(!last().html.includes('<img'))
    assert.ok(last().html.includes('&lt;img'))
  })

  test('nothing is sent when the patient has no email', async () => {
    const before = sent.length
    await emails.sendAppointmentEmail('booked', visit({ patient: { firstName: 'Ali', email: '' } }), 24)
    assert.equal(sent.length, before)
  })
})
