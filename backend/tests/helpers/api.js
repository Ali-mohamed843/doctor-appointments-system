import { mock } from 'node:test'
import { MongoMemoryServer } from 'mongodb-memory-server'

export const DEMO_PASSWORD = 'Testing#Pass1'

export async function startApi() {
  const mongo = await MongoMemoryServer.create()
  Object.assign(process.env, {
    NODE_ENV: 'test',
    MONGODB_URI: mongo.getUri(),
    MONGODB_DB: 'careslot-test',
    JWT_ACCESS_SECRET: 'test-access-secret-0123456789abcdef0123456789',
    JWT_REFRESH_SECRET: 'test-refresh-secret-0123456789abcdef012345678',
    SMTP_HOST: '',
    SEED_PASSWORD: DEMO_PASSWORD,
    CLIENT_URL: 'http://localhost:5173',
    TRUST_PROXY: '0',
  })
  mock.method(console, 'warn', () => {})

  const { default: app } = await import('../../app.js')
  const { connectToDatabase, disconnectFromDatabase } = await import('../../database/mongodb.js')
  const { seedDemoData } = await import('../../scripts/seed.js')
  await connectToDatabase()
  await seedDemoData()

  const server = await new Promise((resolve) => {
    const listener = app.listen(0, () => resolve(listener))
  })
  const base = `http://127.0.0.1:${server.address().port}/api/v1`

  async function call(path, { token, method = 'GET', body, cookie, headers } = {}) {
    const response = await fetch(base + path, {
      method,
      headers: {
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(cookie && { Cookie: cookie }),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    const json = await response.json()
    return {
      status: response.status,
      headers: response.headers,
      body: json,
      setCookie: response.headers.get('set-cookie'),
    }
  }

  async function login(email, password = DEMO_PASSWORD) {
    const response = await call('/auth/login', { method: 'POST', body: { email, password } })
    if (response.status !== 200) throw new Error(`Login failed for ${email}: ${response.body.message}`)
    return {
      token: response.body.data.accessToken,
      cookie: response.setCookie.split(';')[0],
      user: response.body.data.user,
    }
  }

  async function stop() {
    await new Promise((resolve) => server.close(resolve))
    await disconnectFromDatabase()
    await mongo.stop()
  }

  return { call, login, stop }
}
