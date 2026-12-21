import { sendData } from '../utils/response.js'
import { getSettings, loadSettingDocument, presentSettings } from '../utils/settings.js'
import { SLOT_LENGTHS } from '../utils/schedule.js'
import { validate } from '../utils/validation.js'

export async function readSettings(req, res, next) {
  try {
    sendData(res, await getSettings())
  } catch (error) {
    next(error)
  }
}

export async function updateSettings(req, res, next) {
  try {
    const body = req.body ?? {}
    const cancellationWindowHours = Number(body.cancellationWindowHours)
    const bookingWindowDays = Number(body.bookingWindowDays)
    const defaultSlotMinutes = Number(body.defaultSlotMinutes)
    validate({
      cancellationWindowHours:
        Number.isInteger(cancellationWindowHours) &&
        cancellationWindowHours >= 0 &&
        cancellationWindowHours <= 168
          ? null
          : 'Use 0 to 168 hours',
      bookingWindowDays:
        Number.isInteger(bookingWindowDays) && bookingWindowDays >= 1 && bookingWindowDays <= 180
          ? null
          : 'Use 1 to 180 days',
      defaultSlotMinutes: SLOT_LENGTHS.includes(defaultSlotMinutes) ? null : 'Choose 15, 30, 45 or 60',
    })
    const setting = await loadSettingDocument()
    setting.set({ cancellationWindowHours, bookingWindowDays, defaultSlotMinutes })
    await setting.save()
    sendData(res, presentSettings(setting))
  } catch (error) {
    next(error)
  }
}
