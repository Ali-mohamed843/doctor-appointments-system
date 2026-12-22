import mongoose from 'mongoose'
import { MONGODB_DB, MONGODB_URI } from '../config/env.js'

const MAX_POOL_SIZE = 10

let connecting = null

export function connectToDatabase(uri = MONGODB_URI) {
  if (!uri) return Promise.reject(new Error('MONGODB_URI is missing. Add it to backend/.env'))
  if (!connecting) {
    mongoose.set('strictQuery', true)
    connecting = mongoose
      .connect(uri, { dbName: MONGODB_DB, maxPoolSize: MAX_POOL_SIZE, serverSelectionTimeoutMS: 10000 })
      .then(() => mongoose.connection)
      .catch((error) => {
        connecting = null
        throw error
      })
  }
  return connecting
}

export async function disconnectFromDatabase() {
  connecting = null
  await mongoose.disconnect()
}
