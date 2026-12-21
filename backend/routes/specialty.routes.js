import { Router } from 'express'
import {
  createSpecialty,
  deleteSpecialty,
  listSpecialties,
  updateSpecialty,
} from '../controllers/specialty.controller.js'
import { authenticate, authorize } from '../middlewares/auth.middleware.js'

const specialtyRouter = Router()
const adminOnly = [authenticate, authorize('admin')]

specialtyRouter.get('/', listSpecialties)
specialtyRouter.post('/', ...adminOnly, createSpecialty)
specialtyRouter.patch('/:id', ...adminOnly, updateSpecialty)
specialtyRouter.delete('/:id', ...adminOnly, deleteSpecialty)

export default specialtyRouter
