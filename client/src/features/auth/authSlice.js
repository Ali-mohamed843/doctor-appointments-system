import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  status: 'idle',
  accessToken: null,
  user: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    sessionStarted(state, { payload }) {
      state.status = 'ready'
      state.accessToken = payload.accessToken
      state.user = payload.user
    },
    sessionEnded(state) {
      state.status = 'ready'
      state.accessToken = null
      state.user = null
    },
    userUpdated(state, { payload }) {
      state.user = { ...state.user, ...payload }
    },
  },
  extraReducers: (builder) => {
    builder.addMatcher(
      (action) => action.type === 'auth/restore/pending',
      (state) => {
        state.status = 'checking'
      },
    )
  },
})

export const { sessionStarted, sessionEnded, userUpdated } = authSlice.actions

export const selectCurrentUser = (state) => state.auth.user
export const selectAuthStatus = (state) => state.auth.status
export const selectAccessToken = (state) => state.auth.accessToken

export default authSlice.reducer
