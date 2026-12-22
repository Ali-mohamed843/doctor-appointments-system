import { queryValue } from './validation.js'

const DEFAULT_PAGE_SIZE = 10
const MAX_PAGE_SIZE = 100

function positiveInteger(value, fallback) {
  const number = Number(queryValue(value))
  return Number.isSafeInteger(number) && number > 0 ? number : fallback
}

export function paginate(query, total) {
  const pageSize = Math.min(positiveInteger(query.pageSize, DEFAULT_PAGE_SIZE), MAX_PAGE_SIZE)
  const pageCount = Math.max(Math.ceil(total / pageSize), 1)
  const page = Math.min(positiveInteger(query.page, 1), pageCount)
  return { page, pageSize, pageCount, total }
}
