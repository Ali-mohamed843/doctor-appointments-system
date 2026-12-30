import { useDispatch, useSelector } from 'react-redux'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { api, FRESH_SECONDS } from '@/lib/api'
import { today } from '@/lib/dates'
import '@/features/admin/adminApi'
import '@/features/appointments/appointmentsApi'
import '@/features/availability/availabilityApi'
import '@/features/doctors/doctorsApi'
import '@/features/profile/profileApi'
import '@/features/specialties/specialtiesApi'

const PAGE_DATA = {
  '/doctors': () => [['getSpecialties'], ['getDoctors', { page: 1 }]],
  '/appointments': () => [
    ['getSettings'],
    ['getAppointments', { scope: 'upcoming' }],
    ['getAppointments', { scope: 'past' }],
  ],
  '/profile': () => [['getPatientProfile']],
  '/doctor': () => [
    ['getDoctorStats'],
    ['getAppointments', { date: today() }],
    ['getAppointments', { scope: 'upcoming', status: 'pending' }],
  ],
  '/doctor/appointments': () => [['getAppointments', { scope: 'upcoming' }]],
  '/doctor/availability': () => [['getAvailability', undefined, false]],
  '/doctor/profile': () => [['getDoctorProfile'], ['getSpecialties']],
  '/admin': () => [
    ['getAdminStats'],
    ['getAppointments', { scope: 'upcoming', limit: 6 }],
    ['getUsers', { role: 'doctor', status: 'pending', pageSize: 100 }],
    ['getSpecialties'],
  ],
  '/admin/users': () => [['getAdminStats'], ['getUsers', { page: 1 }]],
  '/admin/specialties': () => [['getSpecialties']],
  '/admin/appointments': () => [['getAdminStats'], ['getAppointments', {}]],
  '/admin/settings': () => [['getSettings']],
}

function bookingData(path) {
  const [, doctorId] = path.match(/^\/doctors\/([^/?#]+)$/) ?? []
  if (!doctorId) return []
  return [
    ['getDoctor', doctorId],
    ['getDoctorSlots', { doctorId, from: today(), days: 7, ignore: null }],
  ]
}

export function pageData(path) {
  return PAGE_DATA[path]?.() ?? bookingData(path)
}

export function usePrefetch(path) {
  const dispatch = useDispatch()
  const signedIn = Boolean(useSelector(selectCurrentUser))
  const prefetch = () => {
    if (!signedIn) return
    pageData(path).forEach(([endpoint, args, ifOlderThan = FRESH_SECONDS]) =>
      dispatch(api.util.prefetch(endpoint, args, { ifOlderThan })),
    )
  }
  return { onPointerEnter: prefetch, onFocus: prefetch }
}
