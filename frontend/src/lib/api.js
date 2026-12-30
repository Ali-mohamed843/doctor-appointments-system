import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import i18n, { translateServerMessage } from '@/i18n'
import {
  selectAccessToken,
  selectAuthStatus,
  selectCurrentUser,
  sessionEnded,
  sessionStarted,
} from '@/features/auth/authSlice'

const fetchQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL ?? '/api/v1',
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    const token = selectAccessToken(getState())
    if (token) headers.set('Authorization', `Bearer ${token}`)
    return headers
  },
})

async function rawBaseQuery(args, api, extraOptions) {
  const result = await fetchQuery(args, api, extraOptions)
  if (result.error || !result.data || typeof result.data !== 'object' || !('success' in result.data)) {
    return result
  }
  const { data, message } = result.data
  return { ...result, data: data ?? { message } }
}

export const FRESH_SECONDS = 30
const KEEP_PAGES_SECONDS = 300

const NO_RETRY = new Set(['/auth/login', '/auth/refresh', '/auth/logout'])

let pendingRefresh = null

export function refreshSession(api, extraOptions) {
  pendingRefresh ??= Promise.resolve(
    rawBaseQuery({ url: '/auth/refresh', method: 'POST' }, api, extraOptions),
  ).finally(() => {
    pendingRefresh = null
  })
  return pendingRefresh
}

async function restoredSession(api, extraOptions) {
  const state = api.getState()
  if (selectAuthStatus(state) === 'ready' || !selectCurrentUser(state)) return null
  const refreshed = await refreshSession(api, extraOptions)
  if (selectAuthStatus(api.getState()) !== 'ready') {
    api.dispatch(refreshed.data ? sessionStarted(refreshed.data) : sessionEnded())
  }
  return refreshed
}

async function baseQueryWithReauth(args, api, extraOptions) {
  const url = typeof args === 'string' ? args : args.url
  if (!url.startsWith('/auth/')) {
    const restored = await restoredSession(api, extraOptions)
    if (restored?.error) return restored
  }
  const result = await rawBaseQuery(args, api, extraOptions)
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
  keepUnusedDataFor: KEEP_PAGES_SECONDS,
  refetchOnMountOrArgChange: FRESH_SECONDS,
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

export function errorMessage(error, fallback = i18n.t('common.errors.generic')) {
  if (!error) return null
  if (error.status === 'FETCH_ERROR') return i18n.t('common.errors.network')
  return error.data?.message ? translateServerMessage(error.data.message) : fallback
}

export function fieldErrors(error) {
  return error?.data?.errors ?? {}
}
