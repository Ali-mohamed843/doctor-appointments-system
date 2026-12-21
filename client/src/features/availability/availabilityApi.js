import { api } from '@/lib/api'

export const availabilityApi = api.injectEndpoints({
  endpoints: (build) => ({
    getAvailability: build.query({
      query: () => '/doctors/me/availability',
      providesTags: ['Availability'],
    }),
    saveAvailability: build.mutation({
      query: (body) => ({ url: '/doctors/me/availability', method: 'PUT', body }),
      invalidatesTags: ['Slots', 'Stats', 'Doctor'],
      onQueryStarted(_body, { dispatch, queryFulfilled }) {
        queryFulfilled.then(
          ({ data }) => dispatch(availabilityApi.util.upsertQueryData('getAvailability', undefined, data)),
          () => null,
        )
      },
    }),
    getDoctorStats: build.query({
      query: () => '/doctors/me/stats',
      providesTags: ['Stats'],
    }),
  }),
})

export const { useGetAvailabilityQuery, useSaveAvailabilityMutation, useGetDoctorStatsQuery } =
  availabilityApi
