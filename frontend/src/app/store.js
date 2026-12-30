import { configureStore } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'
import { api } from '@/lib/api'
import authReducer, { selectAuthStatus, selectCurrentUser } from '@/features/auth/authSlice'
import { rememberedUser, rememberUser } from '@/features/auth/rememberedUser'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefault) => getDefault().concat(api.middleware),
  preloadedState: { auth: { status: 'idle', accessToken: null, user: rememberedUser() } },
})

let savedUser

store.subscribe(() => {
  const state = store.getState()
  const user = selectCurrentUser(state)
  if (selectAuthStatus(state) !== 'ready' || user === savedUser) return
  savedUser = user
  rememberUser(user)
})

setupListeners(store.dispatch)
