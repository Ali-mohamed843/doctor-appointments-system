import { http } from 'msw'
import { db, persist } from '../db'
import { API, authenticate, ok, readBody, route, validate } from '../http'
import { patientAccount } from '../views'

export const profileHandlers = [
  http.get(
    `${API}/patients/me`,
    route(({ request }) => ok(patientAccount(authenticate(request, ['patient'])))),
  ),

  http.patch(
    `${API}/patients/me`,
    route(async ({ request }) => {
      const user = authenticate(request, ['patient'])
      const body = await readBody(request)
      validate({
        firstName: body.firstName?.trim() ? null : 'First name is required',
        lastName: body.lastName?.trim() ? null : 'Last name is required',
        dateOfBirth:
          !body.dateOfBirth || body.dateOfBirth < new Date().toISOString().slice(0, 10)
            ? null
            : 'Pick a past date',
      })
      Object.assign(user, {
        firstName: body.firstName.trim(),
        lastName: body.lastName.trim(),
        phone: body.phone ?? '',
      })
      db.patientProfiles[user.id] = { dateOfBirth: body.dateOfBirth ?? '', gender: body.gender ?? '' }
      persist()
      return ok(patientAccount(user))
    }),
  ),

  http.get(
    `${API}/settings`,
    route(() => ok(db.settings)),
  ),
]
