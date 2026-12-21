import { setupWorker } from 'msw/browser'
import { adminHandlers } from './handlers/admin'
import { appointmentHandlers } from './handlers/appointments'
import { authHandlers } from './handlers/auth'
import { doctorHandlers } from './handlers/doctors'
import { profileHandlers } from './handlers/profile'
import { specialtyHandlers } from './handlers/specialties'

export const worker = setupWorker(
  ...authHandlers,
  ...doctorHandlers,
  ...appointmentHandlers,
  ...specialtyHandlers,
  ...profileHandlers,
  ...adminHandlers,
)
