import { api } from '@/lib/api'
import { userUpdated } from '@/features/auth/authSlice'

function syncUser(_, { dispatch, queryFulfilled }) {
  queryFulfilled.then(
    ({ data }) =>
      dispatch(userUpdated({ firstName: data.firstName, lastName: data.lastName, phone: data.phone })),
    () => null,
  )
}

export const profileApi = api.injectEndpoints({
  endpoints: (build) => ({
    getPatientProfile: build.query({
      query: () => '/patients/me',
      providesTags: ['Me'],
    }),
    updatePatientProfile: build.mutation({
      query: (body) => ({ url: '/patients/me', method: 'PATCH', body }),
      invalidatesTags: ['Me'],
      onQueryStarted: syncUser,
    }),
    getDoctorProfile: build.query({
      query: () => '/doctors/me',
      providesTags: ['Me'],
    }),
    updateDoctorProfile: build.mutation({
      query: (body) => ({ url: '/doctors/me', method: 'PATCH', body }),
      invalidatesTags: ['Me', 'Doctor', 'Specialty'],
      onQueryStarted: syncUser,
    }),
    getSettings: build.query({
      query: () => '/settings',
      providesTags: ['Settings'],
    }),
  }),
})

export const {
  useGetPatientProfileQuery,
  useUpdatePatientProfileMutation,
  useGetDoctorProfileQuery,
  useUpdateDoctorProfileMutation,
  useGetSettingsQuery,
} = profileApi
