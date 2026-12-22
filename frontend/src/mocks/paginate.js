export function paginate(rows, params) {
  const pageSize = Number(params.get('pageSize')) || 10
  const pageCount = Math.max(Math.ceil(rows.length / pageSize), 1)
  const page = Math.min(Number(params.get('page')) || 1, pageCount)
  return {
    items: rows.slice((page - 1) * pageSize, page * pageSize),
    page,
    pageSize,
    pageCount,
    total: rows.length,
  }
}
