import { useEffect } from 'react'
import { Provider, useDispatch } from 'react-redux'
import { RouterProvider } from 'react-router'
import { ToastProvider } from '@/components/ui'
import { restoreSession } from '@/features/auth/session'
import { router } from './router'
import { store } from './store'

function SessionBootstrap() {
  const dispatch = useDispatch()

  useEffect(() => {
    dispatch(restoreSession())
  }, [dispatch])

  return null
}

export default function App() {
  return (
    <Provider store={store}>
      <ToastProvider>
        <SessionBootstrap />
        <RouterProvider router={router} />
      </ToastProvider>
    </Provider>
  )
}
