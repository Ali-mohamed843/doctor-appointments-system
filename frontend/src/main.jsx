import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from '@/app/App'
import { store } from '@/app/store'
import { restoreSession } from '@/features/auth/session'
import { setupLanguage } from '@/i18n'
import '@/styles/index.css'

async function enableMocks() {
  if (import.meta.env.VITE_USE_MOCKS !== 'true') return
  const { worker } = await import('@/mocks/browser')
  await worker.start({ onUnhandledRequest: 'bypass', quiet: true })
}

async function connect() {
  await enableMocks()
  store.dispatch(restoreSession())
}

Promise.all([setupLanguage(), connect()]).then(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
