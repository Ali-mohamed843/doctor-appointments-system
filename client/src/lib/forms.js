import { fieldErrors } from './api'

export function applyServerErrors(error, setError) {
  Object.entries(fieldErrors(error)).forEach(([field, message]) =>
    setError(field, { type: 'server', message }),
  )
}
