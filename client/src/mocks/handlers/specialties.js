import { http } from 'msw'
import { db, nextId, persist } from '../db'
import { API, authenticate, fail, findOr404, ok, readBody, route, validate } from '../http'

function withCounts(specialty) {
  const doctorCount = db.users.filter(
    (user) =>
      user.role === 'doctor' &&
      user.status === 'active' &&
      db.doctorProfiles[user.id]?.specialtyId === specialty.id,
  ).length
  return { ...specialty, doctorCount }
}

function validateSpecialty(body, id) {
  const name = body.name?.trim() ?? ''
  validate({ name: name.length >= 2 ? null : 'Name must be at least 2 characters' })
  const duplicate = db.specialties.some(
    (item) => item.id !== id && item.name.toLowerCase() === name.toLowerCase(),
  )
  if (duplicate) throw fail(409, 'That specialty already exists.', { errors: { name: 'Already exists' } })
  return { name, description: body.description?.trim() ?? '' }
}

export const specialtyHandlers = [
  http.get(
    `${API}/specialties`,
    route(() => ok([...db.specialties].sort((a, b) => a.name.localeCompare(b.name)).map(withCounts))),
  ),

  http.post(
    `${API}/specialties`,
    route(async ({ request }) => {
      authenticate(request, ['admin'])
      const specialty = { id: nextId('sp'), ...validateSpecialty(await readBody(request)) }
      db.specialties.push(specialty)
      persist()
      return ok(withCounts(specialty), 201)
    }),
  ),

  http.patch(
    `${API}/specialties/:id`,
    route(async ({ request, params }) => {
      authenticate(request, ['admin'])
      const specialty = findOr404(db.specialties, params.id, 'Specialty')
      Object.assign(specialty, validateSpecialty(await readBody(request), specialty.id))
      persist()
      return ok(withCounts(specialty))
    }),
  ),

  http.delete(
    `${API}/specialties/:id`,
    route(({ request, params }) => {
      authenticate(request, ['admin'])
      const specialty = findOr404(db.specialties, params.id, 'Specialty')
      const inUse = Object.values(db.doctorProfiles).some((profile) => profile.specialtyId === specialty.id)
      if (inUse) return fail(409, 'Move its doctors to another specialty before deleting it.')
      db.specialties = db.specialties.filter((item) => item.id !== specialty.id)
      persist()
      return ok({ id: specialty.id })
    }),
  ),
]
