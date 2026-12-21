import { api } from '@/lib/api'

export const specialtiesApi = api.injectEndpoints({
  endpoints: (build) => ({
    getSpecialties: build.query({
      query: () => '/specialties',
      providesTags: ['Specialty'],
    }),
    createSpecialty: build.mutation({
      query: (body) => ({ url: '/specialties', method: 'POST', body }),
      invalidatesTags: ['Specialty'],
    }),
    updateSpecialty: build.mutation({
      query: ({ id, ...body }) => ({ url: `/specialties/${id}`, method: 'PATCH', body }),
      invalidatesTags: ['Specialty', 'Doctor', 'User'],
    }),
    deleteSpecialty: build.mutation({
      query: (id) => ({ url: `/specialties/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Specialty'],
    }),
  }),
})

export const {
  useGetSpecialtiesQuery,
  useCreateSpecialtyMutation,
  useUpdateSpecialtyMutation,
  useDeleteSpecialtyMutation,
} = specialtiesApi
