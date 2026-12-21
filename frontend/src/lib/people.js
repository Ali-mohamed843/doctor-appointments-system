const TONES = [
  'bg-peach text-orange-800',
  'bg-amber-100 text-amber-800',
  'bg-blue-100 text-blue-800',
  'bg-orange-100 text-orange-800',
  'bg-indigo-100 text-indigo-800',
  'bg-brand-100 text-brand-800',
  'bg-rose-100 text-rose-800',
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
