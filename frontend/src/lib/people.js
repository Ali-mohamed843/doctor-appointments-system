const TONES = [
  'bg-ember-soft text-ember-ink',
  'bg-honey text-honey-ink',
  'bg-clay text-ink',
  'bg-ember text-ink',
  'bg-ink text-bone',
  'bg-dust text-stone',
]

export function fullName(person) {
  if (!person) return ''
  return [person.firstName, person.lastName].filter(Boolean).join(' ')
}

export function doctorName(person) {
  return person ? `Dr. ${fullName(person)}` : ''
}

export function displayName(user) {
  return user?.role === 'doctor' ? doctorName(user) : fullName(user)
}

export function initials(person) {
  return `${person?.firstName?.[0] ?? ''}${person?.lastName?.[0] ?? ''}`.toUpperCase()
}

export function toneFor(seed = '') {
  const hash = [...String(seed)].reduce((total, char) => (total * 31 + char.charCodeAt(0)) >>> 0, 7)
  return TONES[hash % TONES.length]
}
