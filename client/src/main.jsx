import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from '@/app/App'
import '@/styles/index.css'

async function enableMocks() {
  if (import.meta.env.VITE_USE_MOCKS !== 'true') return null
  const [{ worker }, { default: MockInbox }] = await Promise.all([
    import('@/mocks/browser'),
    import('@/mocks/MockInbox'),
  ])
  await worker.start({ onUnhandledRequest: 'bypass', quiet: true })
  return MockInbox
}

enableMocks().then((MockInbox) => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
      {MockInbox && <MockInbox />}
    </StrictMode>,
  )
})
