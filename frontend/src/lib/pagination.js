export function pageItems(page, pageCount) {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1)
  const start = Math.min(Math.max(page - 1, 2), pageCount - 4)
  const end = Math.max(Math.min(page + 1, pageCount - 1), 5)
  const middle = Array.from({ length: end - start + 1 }, (_, index) => start + index)
  return [
    1,
    ...(start > 2 ? ['gap-start'] : []),
    ...middle,
    ...(end < pageCount - 1 ? ['gap-end'] : []),
    pageCount,
  ]
}
