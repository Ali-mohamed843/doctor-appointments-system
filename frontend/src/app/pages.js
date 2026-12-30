export const PAGES = {
  landing: () => import('@/features/landing/LandingPage'),
  notFound: () => import('@/routes/NotFoundPage'),
  login: () => import('@/features/auth/pages/LoginPage'),
  register: () => import('@/features/auth/pages/RegisterPage'),
  forgotPassword: () => import('@/features/auth/pages/ForgotPasswordPage'),
  verifyEmail: () => import('@/features/auth/pages/VerifyEmailPage'),
  resetPassword: () => import('@/features/auth/pages/ResetPasswordPage'),
  doctors: () => import('@/features/doctors/pages/DoctorsPage'),
  booking: () => import('@/features/booking/pages/BookingPage'),
  patientAppointments: () => import('@/features/appointments/pages/PatientAppointmentsPage'),
  patientProfile: () => import('@/features/profile/pages/PatientProfilePage'),
  doctorDashboard: () => import('@/features/doctor-dashboard/pages/DoctorDashboardPage'),
  doctorAppointments: () => import('@/features/doctor-dashboard/pages/DoctorAppointmentsPage'),
  availability: () => import('@/features/availability/pages/AvailabilityPage'),
  doctorProfile: () => import('@/features/profile/pages/DoctorProfilePage'),
  adminOverview: () => import('@/features/admin/pages/AdminOverviewPage'),
  adminUsers: () => import('@/features/admin/pages/AdminUsersPage'),
  adminSpecialties: () => import('@/features/admin/pages/AdminSpecialtiesPage'),
  adminAppointments: () => import('@/features/admin/pages/AdminAppointmentsPage'),
  adminSettings: () => import('@/features/admin/pages/AdminSettingsPage'),
}

const NEXT_PAGES = {
  guest: ['login', 'register', 'doctors', 'doctorDashboard', 'adminOverview'],
  patient: ['doctors', 'booking', 'patientAppointments', 'patientProfile'],
  doctor: ['doctorDashboard', 'doctorAppointments', 'availability', 'doctorProfile'],
  admin: ['adminOverview', 'adminUsers', 'adminSpecialties', 'adminAppointments', 'adminSettings'],
}

const whenIdle = globalThis.requestIdleCallback ?? ((task) => setTimeout(task, 300))

export function loadNextPages(role = 'guest') {
  whenIdle(() => NEXT_PAGES[role].forEach((name) => PAGES[name]().catch(() => null)))
}
