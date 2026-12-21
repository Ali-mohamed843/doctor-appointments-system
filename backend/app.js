import cookieParser from 'cookie-parser'
import express from 'express'
import { PORT, TRUST_PROXY } from './config/env.js'
import { connectToDatabase } from './database/mongodb.js'
import { errorHandler, notFoundRoute } from './middlewares/error.middleware.js'
import { requireDatabase } from './middlewares/database.middleware.js'
import { securityMiddleware } from './middlewares/security.middleware.js'
import adminRouter from './routes/admin.routes.js'
import appointmentRouter from './routes/appointment.routes.js'
import authRouter from './routes/auth.routes.js'
import doctorRouter from './routes/doctor.routes.js'
import patientRouter from './routes/patient.routes.js'
import settingRouter from './routes/setting.routes.js'
import specialtyRouter from './routes/specialty.routes.js'

const app = express()

app.set('trust proxy', TRUST_PROXY)
app.disable('x-powered-by')

app.use(express.json({ limit: '100kb' }))
app.use(express.urlencoded({ extended: false, limit: '100kb' }))
app.use(cookieParser())

app.use(securityMiddleware)
app.use('/api', requireDatabase)

app.get('/api/v1/health', (req, res) => res.json({ success: true, data: { status: 'ok' } }))
app.use('/api/v1/auth', authRouter)
app.use('/api/v1/doctors', doctorRouter)
app.use('/api/v1/appointments', appointmentRouter)
app.use('/api/v1/patients', patientRouter)
app.use('/api/v1/specialties', specialtyRouter)
app.use('/api/v1/settings', settingRouter)
app.use('/api/v1/admin', adminRouter)

app.use(notFoundRoute)
app.use(errorHandler)

if (import.meta.main) {
  app.listen(PORT, async () => {
    try {
      await connectToDatabase()
      console.log(`CareSlot API listening on http://localhost:${PORT}`)
    } catch (error) {
      console.error(`Could not connect to MongoDB: ${error.message}`)
      process.exit(1)
    }
  })
}

export default app
