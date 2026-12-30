import { createBrowserRouter } from 'react-router'
import PublicLayout from '@/layouts/PublicLayout'
import AuthLayout from '@/layouts/AuthLayout'
import DashboardLayout from '@/layouts/DashboardLayout'
import RequireRole from '@/routes/RequireRole'
import GuestOnly from '@/routes/GuestOnly'
import RouteError from '@/routes/RouteError'
import AppShell from './AppShell'
import { PAGES } from './pages'

const page = (load) => async () => ({ Component: (await load()).default })

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { index: true, lazy: page(PAGES.landing) },
          { path: '*', lazy: page(PAGES.notFound) },
        ],
      },
      {
        element: <AuthLayout />,
        children: [
          {
            element: <GuestOnly />,
            children: [
              { path: 'login', lazy: page(PAGES.login) },
              { path: 'register', lazy: page(PAGES.register) },
              {
                path: 'forgot-password',
                lazy: page(PAGES.forgotPassword),
              },
            ],
          },
          { path: 'verify-email', lazy: page(PAGES.verifyEmail) },
          { path: 'reset-password', lazy: page(PAGES.resetPassword) },
        ],
      },
      {
        element: <RequireRole roles={['patient']} />,
        children: [
          {
            element: <PublicLayout />,
            children: [
              { path: 'doctors', lazy: page(PAGES.doctors) },
              { path: 'doctors/:doctorId', lazy: page(PAGES.booking) },
              {
                path: 'appointments',
                lazy: page(PAGES.patientAppointments),
              },
              { path: 'profile', lazy: page(PAGES.patientProfile) },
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
                lazy: page(PAGES.doctorDashboard),
              },
              {
                path: 'appointments',
                lazy: page(PAGES.doctorAppointments),
              },
              {
                path: 'availability',
                lazy: page(PAGES.availability),
              },
              { path: 'profile', lazy: page(PAGES.doctorProfile) },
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
              { index: true, lazy: page(PAGES.adminOverview) },
              { path: 'users', lazy: page(PAGES.adminUsers) },
              {
                path: 'specialties',
                lazy: page(PAGES.adminSpecialties),
              },
              {
                path: 'appointments',
                lazy: page(PAGES.adminAppointments),
              },
              { path: 'settings', lazy: page(PAGES.adminSettings) },
            ],
          },
        ],
      },
    ],
  },
])
