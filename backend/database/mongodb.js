import mongoose from 'mongoose'
import { MONGODB_URI } from '../config/env.js'

export async function connectToDatabase(uri = MONGODB_URI) {
  if (!uri) throw new Error('MONGODB_URI is missing. Add it to your .env file')
  mongoose.set('strictQuery', true)
  await mongoose.connect(uri)
  return mongoose.connection
}

export function disconnectFromDatabase() {
  return mongoose.disconnect()
}
