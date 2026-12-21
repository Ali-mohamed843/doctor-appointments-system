import { createBrowserRouter } from 'react-router'
import PublicLayout from '@/layouts/PublicLayout'
import AuthLayout from '@/layouts/AuthLayout'
import DashboardLayout from '@/layouts/DashboardLayout'
import RequireRole from '@/routes/RequireRole'
import GuestOnly from '@/routes/GuestOnly'
import RouteError from '@/routes/RouteError'
import AppShell from './AppShell'

const page = (load) => async () => ({ Component: (await load()).default })

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { index: true, lazy: page(() => import('@/features/landing/LandingPage')) },
          { path: '*', lazy: page(() => import('@/routes/NotFoundPage')) },
        ],
      },
      {
        element: <AuthLayout />,
        children: [
          {
            element: <GuestOnly />,
            children: [
              { path: 'login', lazy: page(() => import('@/features/auth/pages/LoginPage')) },
              { path: 'register', lazy: page(() => import('@/features/auth/pages/RegisterPage')) },
              {
                path: 'forgot-password',
                lazy: page(() => import('@/features/auth/pages/ForgotPasswordPage')),
              },
            ],
          },
          { path: 'verify-email', lazy: page(() => import('@/features/auth/pages/VerifyEmailPage')) },
          { path: 'reset-password', lazy: page(() => import('@/features/auth/pages/ResetPasswordPage')) },
        ],
      },
      {
        element: <RequireRole roles={['patient']} />,
        children: [
          {
            element: <PublicLayout />,
            children: [
              { path: 'doctors', lazy: page(() => import('@/features/doctors/pages/DoctorsPage')) },
              { path: 'doctors/:doctorId', lazy: page(() => import('@/features/booking/pages/BookingPage')) },
              {
                path: 'appointments',
                lazy: page(() => import('@/features/appointments/pages/PatientAppointmentsPage')),
              },
              { path: 'profile', lazy: page(() => import('@/features/profile/pages/PatientProfilePage')) },
            ],
          },
        ],
      },
      {
        path: 'doctor',
        element: <RequireRole roles={['doctor']} />,
        children: [
          {
            element: <DashboardLayout />,
            children: [
              {
                index: true,
                lazy: page(() => import('@/features/doctor-dashboard/pages/DoctorDashboardPage')),
              },
              {
                path: 'appointments',
                lazy: page(() => import('@/features/doctor-dashboard/pages/DoctorAppointmentsPage')),
              },
              {
                path: 'availability',
                lazy: page(() => import('@/features/availability/pages/AvailabilityPage')),
              },
              { path: 'profile', lazy: page(() => import('@/features/profile/pages/DoctorProfilePage')) },
            ],
          },
        ],
      },
      {
        path: 'admin',
        element: <RequireRole roles={['admin']} />,
        children: [
          {
            element: <DashboardLayout />,
            children: [
              { index: true, lazy: page(() => import('@/features/admin/pages/AdminOverviewPage')) },
              { path: 'users', lazy: page(() => import('@/features/admin/pages/AdminUsersPage')) },
              {
                path: 'specialties',
                lazy: page(() => import('@/features/admin/pages/AdminSpecialtiesPage')),
              },
              {
                path: 'appointments',
                lazy: page(() => import('@/features/admin/pages/AdminAppointmentsPage')),
              },
              { path: 'settings', lazy: page(() => import('@/features/admin/pages/AdminSettingsPage')) },
            ],
          },
        ],
      },
    ],
  },
])
