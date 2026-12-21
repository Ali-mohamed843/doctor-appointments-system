import { api } from '@/lib/api'

export const doctorsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getDoctors: build.query({
      query: ({ specialty, q } = {}) => ({
        url: '/doctors',
        params: { ...(specialty && { specialty }), ...(q && { q }) },
      }),
      providesTags: ['Doctor', 'Slots'],
    }),
    getDoctor: build.query({
      query: (doctorId) => `/doctors/${doctorId}`,
      providesTags: (_result, _error, doctorId) => [{ type: 'Doctor', id: doctorId }],
    }),
    getDoctorSlots: build.query({
      query: ({ doctorId, from, days = 7, ignore }) => ({
        url: `/doctors/${doctorId}/slots`,
        params: { from, days, ...(ignore && { ignore }) },
      }),
      providesTags: ['Slots'],
    }),
  }),
})

export const { useGetDoctorsQuery, useGetDoctorQuery, useGetDoctorSlotsQuery } = doctorsApi
