import { Router } from 'express'
import {
  getDoctor,
  getDoctorSlots,
  getMyAvailability,
  getMyProfile,
  getMyStats,
  listDoctors,
  updateMyAvailability,
  updateMyProfile,
} from '../controllers/doctor.controller.js'
import { authenticate, authorize } from '../middlewares/auth.middleware.js'

const doctorRouter = Router()
const doctorOnly = authorize('doctor')

doctorRouter.use(authenticate)

doctorRouter.get('/', listDoctors)
doctorRouter.get('/me', doctorOnly, getMyProfile)
doctorRouter.patch('/me', doctorOnly, updateMyProfile)
doctorRouter.get('/me/availability', doctorOnly, getMyAvailability)
doctorRouter.put('/me/availability', doctorOnly, updateMyAvailability)
doctorRouter.get('/me/stats', doctorOnly, getMyStats)
doctorRouter.get('/:doctorId', getDoctor)
doctorRouter.get('/:doctorId/slots', getDoctorSlots)

export default doctorRouter
