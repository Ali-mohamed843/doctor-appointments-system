export function publicCache(seconds) {
  return (req, res, next) => {
    res.vary('Authorization')
    res.set(
      'Cache-Control',
      req.get('authorization') ? 'private, no-cache' : `public, max-age=0, s-maxage=${seconds}`,
    )
    next()
  }
}
