import { Router } from 'express'
import { readSettings } from '../controllers/setting.controller.js'
import { publicCache } from '../middlewares/cache.middleware.js'

const settingRouter = Router()

settingRouter.get('/', publicCache(60), readSettings)

export default settingRouter
