import { api, refreshSession } from '@/lib/api'
import { sessionEnded, sessionStarted } from './authSlice'

export const authApi = api.injectEndpoints({
  endpoints: (build) => ({
    register: build.mutation({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
    }),
    verifyEmail: build.mutation({
      query: (token) => ({ url: '/auth/verify-email', method: 'POST', body: { token } }),
    }),
    resendVerification: build.mutation({
      query: (email) => ({ url: '/auth/resend-verification', method: 'POST', body: { email } }),
    }),
    forgotPassword: build.mutation({
      query: (email) => ({ url: '/auth/forgot-password', method: 'POST', body: { email } }),
    }),
    resetPassword: build.mutation({
      query: (body) => ({ url: '/auth/reset-password', method: 'POST', body }),
    }),
    changePassword: build.mutation({
      query: (body) => ({ url: '/auth/password', method: 'PATCH', body }),
    }),
    login: build.mutation({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
      onQueryStarted(_, { dispatch, queryFulfilled }) {
        queryFulfilled.then(
          ({ data }) => {
            dispatch(api.util.resetApiState())
            dispatch(sessionStarted(data))
          },
          () => null,
        )
      },
    }),
    refresh: build.mutation({
      queryFn: (_, queryApi, extraOptions) => refreshSession(queryApi, extraOptions),
    }),
    logout: build.mutation({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        await queryFulfilled.catch(() => null)
        dispatch(sessionEnded())
        dispatch(api.util.resetApiState())
      },
    }),
  }),
})

export const {
  useRegisterMutation,
  useVerifyEmailMutation,
  useResendVerificationMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useChangePasswordMutation,
  useLoginMutation,
  useLogoutMutation,
} = authApi
