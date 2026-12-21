import { Router } from 'express'
import { getMyProfile, updateMyProfile } from '../controllers/patient.controller.js'
import { authenticate, authorize } from '../middlewares/auth.middleware.js'

const patientRouter = Router()

patientRouter.use(authenticate, authorize('patient'))

patientRouter.get('/me', getMyProfile)
patientRouter.patch('/me', updateMyProfile)

export default patientRouter
