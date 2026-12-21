export class AppError extends Error {
  constructor(status, message, extra = {}) {
    super(message)
    this.status = status
    this.extra = extra
  }
}

export const notFound = (label) => new AppError(404, `${label} not found.`)
