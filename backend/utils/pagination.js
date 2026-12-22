import { queryValue } from './validation.js'

const DEFAULT_PAGE_SIZE = 10
const MAX_PAGE_SIZE = 100

function positiveInteger(value, fallback) {
  const number = Number(queryValue(value))
  return Number.isSafeInteger(number) && number > 0 ? number : fallback
}

function requestedPage(query) {
  return {
    page: positiveInteger(query.page, 1),
    pageSize: Math.min(positiveInteger(query.pageSize, DEFAULT_PAGE_SIZE), MAX_PAGE_SIZE),
  }
}

export function paginate(query, total) {
  const { page, pageSize } = requestedPage(query)
  const pageCount = Math.max(Math.ceil(total / pageSize), 1)
  return { page: Math.min(page, pageCount), pageSize, pageCount, total }
}

export async function fetchPage(query, { count, find }) {
  const { page, pageSize } = requestedPage(query)
  const rowsOf = (number) => find((number - 1) * pageSize, pageSize)
  const [total, rows] = await Promise.all([count(), rowsOf(page)])
  const paging = paginate(query, total)
  return { rows: paging.page === page ? rows : await rowsOf(paging.page), paging }
}
