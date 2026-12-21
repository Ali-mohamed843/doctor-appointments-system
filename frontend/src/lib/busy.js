import { createSelector } from '@reduxjs/toolkit'
import { api } from './api'

const BACKGROUND_REFRESH = new Set(['getDoctorSlots'])

const isPending = (entry) => entry?.status === 'pending'

export const selectBusy = createSelector(
  [(state) => state[api.reducerPath].queries, (state) => state[api.reducerPath].mutations],
  (queries, mutations) => {
    const saving = Object.values(mutations).some(isPending)
    const loading = Object.values(queries).some(
      (entry) =>
        isPending(entry) && !(entry.data !== undefined && BACKGROUND_REFRESH.has(entry.endpointName)),
    )
    if (saving) return 'saving'
    if (loading) return 'loading'
    return null
  },
)
