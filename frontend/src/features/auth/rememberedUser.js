const STORAGE_KEY = 'careslot.user'
const ROLES = ['patient', 'doctor', 'admin']

export function rememberedUser() {
  try {
    const { role, firstName, lastName, status } = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return ROLES.includes(role) ? { role, firstName, lastName, status } : null
  } catch {
    return null
  }
}

export function rememberUser(user) {
  try {
    if (!user) return localStorage.removeItem(STORAGE_KEY)
    const { role, firstName, lastName, status } = user
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ role, firstName, lastName, status }))
  } catch {
    return
  }
}
