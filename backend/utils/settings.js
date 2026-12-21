import { Setting } from '../models/setting.model.js'

function present(setting) {
  return {
    cancellationWindowHours: setting.cancellationWindowHours,
    bookingWindowDays: setting.bookingWindowDays,
    defaultSlotMinutes: setting.defaultSlotMinutes,
  }
}

export async function loadSettingDocument() {
  const existing = await Setting.findOne({ key: 'global' })
  if (existing) return existing
  try {
    return await Setting.create({ key: 'global' })
  } catch (error) {
    if (error.code === 11000) return Setting.findOne({ key: 'global' })
    throw error
  }
}

export async function getSettings() {
  return present(await loadSettingDocument())
}

export { present as presentSettings }
