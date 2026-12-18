import { db } from './db.ts'
import type { SettingsValues } from './types.ts'

export async function getSetting<K extends keyof SettingsValues>(
  key: K,
): Promise<SettingsValues[K] | undefined> {
  const row = await db.settings.get(key)
  // Rows are only written by setSetting, which pairs each key with its own value type.
  return row?.value as SettingsValues[K] | undefined
}

export async function setSetting<K extends keyof SettingsValues>(
  key: K,
  value: SettingsValues[K],
): Promise<void> {
  await db.settings.put({ key, value })
}

export function clearSetting(key: keyof SettingsValues): Promise<void> {
  return db.settings.delete(key)
}
