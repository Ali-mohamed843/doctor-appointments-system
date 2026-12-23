import { createAsyncThunk } from '@reduxjs/toolkit'
import { authApi } from './authApi'
import { selectAuthStatus, sessionEnded, sessionStarted } from './authSlice'

export const restoreSession = createAsyncThunk(
  'auth/restore',
  async (_, { dispatch }) => {
    const result = await dispatch(authApi.endpoints.refresh.initiate())
    dispatch(result.data ? sessionStarted(result.data) : sessionEnded())
  },
  { condition: (_, { getState }) => selectAuthStatus(getState()) === 'idle' },
)

export const ROLE_HOME = {
  patient: '/doctors',
  doctor: '/doctor',
  admin: '/admin',
}

export function pageAfterLogin(from, role) {
  if (!from || from.pathname === '/login') return ROLE_HOME[role]
  return `${from.pathname}${from.search ?? ''}${from.hash ?? ''}`
}
