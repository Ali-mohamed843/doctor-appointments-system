import { Router } from 'express'
import { readSettings } from '../controllers/setting.controller.js'

const settingRouter = Router()

settingRouter.get('/', readSettings)

export default settingRouter
