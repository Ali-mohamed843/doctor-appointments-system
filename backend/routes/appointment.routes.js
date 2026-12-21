import { Router } from 'express'
import {
  cancelAppointment,
  createAppointment,
  listAppointments,
  rescheduleAppointment,
  updateAppointmentNote,
  updateAppointmentStatus,
} from '../controllers/appointment.controller.js'
import { authenticate, authorize } from '../middlewares/auth.middleware.js'

const appointmentRouter = Router()
const patientOnly = authorize('patient')
const doctorOnly = authorize('doctor')

appointmentRouter.use(authenticate)

appointmentRouter.get('/', listAppointments)
appointmentRouter.post('/', patientOnly, createAppointment)
appointmentRouter.patch('/:id/cancel', patientOnly, cancelAppointment)
appointmentRouter.patch('/:id/reschedule', patientOnly, rescheduleAppointment)
appointmentRouter.patch('/:id/status', doctorOnly, updateAppointmentStatus)
appointmentRouter.patch('/:id/note', doctorOnly, updateAppointmentNote)

export default appointmentRouter
