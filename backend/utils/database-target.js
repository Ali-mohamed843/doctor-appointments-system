import { MONGODB_DB, MONGODB_URI } from '../config/env.js'

export function databaseTarget() {
  const server = MONGODB_URI.replace(/^mongodb(\+srv)?:\/\//, '')
    .split(/[/?]/)[0]
    .split('@')
    .pop()
  return `${server}/${MONGODB_DB}`
}
