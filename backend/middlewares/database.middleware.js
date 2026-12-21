import { connectToDatabase } from '../database/mongodb.js'

export async function requireDatabase(req, res, next) {
  try {
    await connectToDatabase()
    next()
  } catch (error) {
    next(error)
  }
}
