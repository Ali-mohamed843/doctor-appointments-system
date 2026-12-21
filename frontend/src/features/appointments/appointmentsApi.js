import { api } from '@/lib/api'

const CHANGES = ['Appointment', 'Slots', 'Stats', 'Doctor']

export const appointmentsApi = api.injectEndpoints({
  endpoints: (build) => ({
    getAppointments: build.query({
      query: (params = {}) => ({ url: '/appointments', params }),
      providesTags: ['Appointment'],
    }),
    bookAppointment: build.mutation({
      query: (body) => ({ url: '/appointments', method: 'POST', body }),
      invalidatesTags: CHANGES,
    }),
    cancelAppointment: build.mutation({
      query: (id) => ({ url: `/appointments/${id}/cancel`, method: 'PATCH' }),
      invalidatesTags: CHANGES,
    }),
    rescheduleAppointment: build.mutation({
      query: ({ id, ...body }) => ({ url: `/appointments/${id}/reschedule`, method: 'PATCH', body }),
      invalidatesTags: CHANGES,
    }),
    updateAppointmentStatus: build.mutation({
      query: ({ id, ...body }) => ({ url: `/appointments/${id}/status`, method: 'PATCH', body }),
      invalidatesTags: CHANGES,
    }),
    updateAppointmentNote: build.mutation({
      query: ({ id, note }) => ({ url: `/appointments/${id}/note`, method: 'PATCH', body: { note } }),
      invalidatesTags: ['Appointment'],
    }),
  }),
})

export const {
  useGetAppointmentsQuery,
  useBookAppointmentMutation,
  useCancelAppointmentMutation,
  useRescheduleAppointmentMutation,
  useUpdateAppointmentStatusMutation,
  useUpdateAppointmentNoteMutation,
} = appointmentsApi
