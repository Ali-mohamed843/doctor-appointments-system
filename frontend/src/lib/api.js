import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { selectAccessToken, sessionEnded, sessionStarted } from '@/features/auth/authSlice'

const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL ?? '/api',
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    const token = selectAccessToken(getState())
    if (token) headers.set('Authorization', `Bearer ${token}`)
    return headers
  },
})

const NO_RETRY = new Set(['/auth/login', '/auth/refresh', '/auth/logout'])

let pendingRefresh = null

function refreshSession(api, extraOptions) {
  pendingRefresh ??= Promise.resolve(
    rawBaseQuery({ url: '/auth/refresh', method: 'POST' }, api, extraOptions),
  ).finally(() => {
    pendingRefresh = null
  })
  return pendingRefresh
}

async function baseQueryWithReauth(args, api, extraOptions) {
  const result = await rawBaseQuery(args, api, extraOptions)
  const url = typeof args === 'string' ? args : args.url
  if (result.error?.status !== 401 || NO_RETRY.has(url)) return result

  const refreshed = await refreshSession(api, extraOptions)
  if (refreshed.data) {
    api.dispatch(sessionStarted(refreshed.data))
    return rawBaseQuery(args, api, extraOptions)
  }
  api.dispatch(sessionEnded())
  return result
}

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'Me',
    'Doctor',
    'Slots',
    'Appointment',
    'Availability',
    'Specialty',
    'User',
    'Stats',
    'Settings',
  ],
  endpoints: () => ({}),
})

export function errorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return null
  if (error.status === 'FETCH_ERROR') return 'Cannot reach the server. Check your connection.'
  return error.data?.message ?? fallback
}

export function fieldErrors(error) {
  return error?.data?.errors ?? {}
}
