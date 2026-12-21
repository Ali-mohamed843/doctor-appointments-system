import { Router } from 'express'
import {
  createDoctor,
  deleteUser,
  getDoctorAccount,
  getStats,
  listUsers,
  setUserStatus,
  updateDoctor,
} from '../controllers/admin.controller.js'
import { updateSettings } from '../controllers/setting.controller.js'
import { authenticate, authorize } from '../middlewares/auth.middleware.js'

const adminRouter = Router()

adminRouter.use(authenticate, authorize('admin'))

adminRouter.get('/stats', getStats)
adminRouter.get('/users', listUsers)
adminRouter.patch('/users/:id/status', setUserStatus)
adminRouter.delete('/users/:id', deleteUser)
adminRouter.get('/doctors/:id', getDoctorAccount)
adminRouter.post('/doctors', createDoctor)
adminRouter.patch('/doctors/:id', updateDoctor)
adminRouter.put('/settings', updateSettings)

export default adminRouter
