import { api } from '@/lib/api'

export const adminApi = api.injectEndpoints({
  endpoints: (build) => ({
    getAdminStats: build.query({
      query: () => '/admin/stats',
      providesTags: ['Stats'],
    }),
    getUsers: build.query({
      query: (params = {}) => ({ url: '/admin/users', params }),
      providesTags: ['User'],
    }),
    setUserStatus: build.mutation({
      query: ({ id, status }) => ({ url: `/admin/users/${id}/status`, method: 'PATCH', body: { status } }),
      invalidatesTags: ['User', 'Stats', 'Doctor', 'Specialty'],
    }),
    deleteUser: build.mutation({
      query: (id) => ({ url: `/admin/users/${id}`, method: 'DELETE' }),
      invalidatesTags: ['User', 'Stats', 'Doctor', 'Specialty'],
    }),
    getAdminDoctor: build.query({
      query: (id) => `/admin/doctors/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'User', id }],
    }),
    createDoctor: build.mutation({
      query: (body) => ({ url: '/admin/doctors', method: 'POST', body }),
      invalidatesTags: ['User', 'Stats', 'Doctor', 'Specialty'],
    }),
    updateDoctor: build.mutation({
      query: ({ id, ...body }) => ({ url: `/admin/doctors/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['User', 'Doctor', 'Specialty'],
    }),
    saveSettings: build.mutation({
      query: (body) => ({ url: '/admin/settings', method: 'PUT', body }),
      invalidatesTags: ['Settings'],
    }),
  }),
})

export const {
  useGetAdminStatsQuery,
  useGetUsersQuery,
  useSetUserStatusMutation,
  useDeleteUserMutation,
  useGetAdminDoctorQuery,
  useCreateDoctorMutation,
  useUpdateDoctorMutation,
  useSaveSettingsMutation,
} = adminApi
