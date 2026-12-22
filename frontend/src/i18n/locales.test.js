import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import ar from './locales/ar'
import en from './locales/en'
import i18n, {
  changeLanguage,
  joinDetails,
  specialtyName,
  translateFieldError,
  translateServerMessage,
} from './index'

const PLURAL = /_(zero|one|two|few|many|other)$/

function flatten(messages, prefix = '') {
  return Object.entries(messages).flatMap(([key, value]) =>
    typeof value === 'string' ? [[prefix + key, value]] : flatten(value, `${prefix}${key}.`),
  )
}

const keysOf = (messages) => [...new Set(flatten(messages).map(([key]) => key.replace(PLURAL, '')))].sort()

const sources = Object.values(
  import.meta.glob('../**/*.{js,jsx}', { query: '?raw', import: 'default', eager: true }),
)

describe('translations', () => {
  test('Arabic and English have the same keys', () => {
    expect(keysOf(ar.translation)).toEqual(keysOf(en.translation))
  })

  test('no message is empty', () => {
    const empty = [...flatten(ar), ...flatten(en)].filter(([, value]) => !value.trim())
    expect(empty).toEqual([])
  })

  test('every key used in the app exists', () => {
    const known = new Set(keysOf(en.translation))
    const spaces = Object.keys(en.translation).join('|')
    const pattern = new RegExp(`['"]((?:${spaces})\\.[A-Za-z.]+)['"]`, 'g')
    const used = sources.flatMap((source) => [...source.matchAll(pattern)].map((match) => match[1]))
    expect(used.length).toBeGreaterThan(300)
    expect(used.filter((key) => !known.has(key))).toEqual([])
  })
})

describe('Arabic', () => {
  beforeAll(() => changeLanguage('ar'))
  afterAll(() => changeLanguage('en'))

  test('uses the right plural form', () => {
    const doctors = (count) => i18n.t('doctors.count', { count })
    expect([1, 2, 5, 11].map(doctors)).toEqual(['طبيب واحد', 'طبيبان', '5 أطباء', '11 طبيبًا'])
  })

  test('translates messages from the API and keeps unknown ones', () => {
    expect(translateServerMessage('Email or password is incorrect.')).toBe(
      'البريد الإلكتروني أو كلمة المرور غير صحيحة.',
    )
    expect(translateServerMessage('Changes are allowed up to 24 hours before the visit.')).toBe(
      'يُسمح بالتعديل حتى 24 ساعة قبل الزيارة.',
    )
    expect(translateServerMessage('Unknown message.')).toBe('Unknown message.')
  })

  test('translates field errors and specialties', () => {
    expect(translateFieldError('validation.passwordNumber')).toBe('أضف رقمًا')
    expect(translateFieldError('Current password is incorrect')).toBe('كلمة المرور الحالية غير صحيحة')
    expect(specialtyName({ name: 'Cardiology' })).toBe('القلب')
    expect(specialtyName({ name: 'Sports Medicine' })).toBe('Sports Medicine')
  })

  test('keeps English names together inside Arabic text', () => {
    expect(joinDetails(['Cairo Clinic', '12 سنة'])).toBe('\u2068Cairo Clinic\u2069 · 12 سنة')
    expect(i18n.t('common.doctorName', { name: 'Nour' })).toBe('د. \u2068Nour\u2069')
  })
})
