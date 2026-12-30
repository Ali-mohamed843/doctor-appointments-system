import { beforeEach, describe, expect, test, vi } from 'vitest'

const remembered = { role: 'admin', firstName: 'Mona', lastName: 'Adel', status: 'active' }
const session = { accessToken: 'fresh-token', user: { id: 'u1', email: 'mona@careslot.test', ...remembered } }

function answer(status, data) {
  return new Response(JSON.stringify({ success: status < 400, data }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

async function openApp({ user, refresh }) {
  const saved = new Map(user ? [['careslot.user', JSON.stringify(user)]] : [])
  vi.stubGlobal('localStorage', {
    getItem: (key) => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, value),
    removeItem: (key) => saved.delete(key),
  })
  const requests = []
  vi.stubGlobal('fetch', async (request) => {
    const path = new URL(request.url).pathname
    requests.push({ path, token: request.headers.get('Authorization') })
    return path.endsWith('/auth/refresh') ? refresh() : answer(200, { patients: 3 })
  })
  const { store } = await import('@/app/store')
  const { restoreSession } = await import('./session')
  const { adminApi } = await import('@/features/admin/adminApi')
  const stats = () => store.dispatch(adminApi.endpoints.getAdminStats.initiate())
  return { store, requests, saved, stats, restore: () => store.dispatch(restoreSession()) }
}

describe('opening the app again', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.stubEnv('VITE_API_URL', 'http://localhost/api/v1')
  })

  test('knows who is signed in before the server answers', async () => {
    const { store } = await openApp({ user: remembered, refresh: () => answer(200, session) })
    expect(store.getState().auth).toEqual({ status: 'idle', accessToken: null, user: remembered })
  })

  test('page data waits for one session check and then sends the new token', async () => {
    const app = await openApp({ user: remembered, refresh: () => answer(200, session) })
    const [, stats] = await Promise.all([app.restore(), app.stats()])
    expect(stats.data).toEqual({ patients: 3 })
    expect(app.requests).toEqual([
      { path: '/api/v1/auth/refresh', token: null },
      { path: '/api/v1/admin/stats', token: 'Bearer fresh-token' },
    ])
  })

  test('an ended session clears the remembered user and asks for no data', async () => {
    const app = await openApp({ user: remembered, refresh: () => answer(401) })
    await Promise.all([app.restore(), app.stats()])
    expect(app.store.getState().auth).toEqual({ status: 'ready', accessToken: null, user: null })
    expect(app.saved.size).toBe(0)
    expect(app.requests.map((request) => request.path)).toEqual(['/api/v1/auth/refresh'])
  })

  test('remembers only what the first screen needs', async () => {
    const app = await openApp({ refresh: () => answer(200, session) })
    await app.restore()
    expect(JSON.parse(app.saved.get('careslot.user'))).toEqual(remembered)
  })

  test('ignores a damaged or unknown remembered user', async () => {
    const { store } = await openApp({ user: { role: 'owner' }, refresh: () => answer(401) })
    expect(store.getState().auth.user).toBeNull()
  })
})
