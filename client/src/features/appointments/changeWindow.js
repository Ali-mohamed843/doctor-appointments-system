export function hoursUntil(appointment) {
  const start = new Date(`${appointment.date}T${appointment.startTime}:00`)
  return (start.getTime() - Date.now()) / 3600000
}

export function canChange(appointment, windowHours) {
  return ['pending', 'confirmed'].includes(appointment.status) && hoursUntil(appointment) >= windowHours
}
