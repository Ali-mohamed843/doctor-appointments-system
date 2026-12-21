export function sendData(res, data, status = 200, message) {
  return res.status(status).json({ success: true, ...(message && { message }), data })
}

export function sendMessage(res, message, status = 200) {
  return res.status(status).json({ success: true, message, data: null })
}
