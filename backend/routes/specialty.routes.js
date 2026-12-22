import { Router } from 'express'
import {
  createSpecialty,
  deleteSpecialty,
  listSpecialties,
  updateSpecialty,
} from '../controllers/specialty.controller.js'
import { authenticate, authorize } from '../middlewares/auth.middleware.js'
import { publicCache } from '../middlewares/cache.middleware.js'

const specialtyRouter = Router()
const adminOnly = [authenticate, authorize('admin')]

specialtyRouter.get('/', publicCache(60), listSpecialties)
specialtyRouter.post('/', ...adminOnly, createSpecialty)
specialtyRouter.patch('/:id', ...adminOnly, updateSpecialty)
specialtyRouter.delete('/:id', ...adminOnly, deleteSpecialty)

export default specialtyRouter
