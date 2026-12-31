import { isPresetScheme } from '../shift-calculator/types'
import type { ShiftConfiguration, ShiftScheme } from '../shift-calculator/types'
import {
  isValidColor,
  isValidDate,
  isValidEntryTime,
  isValidWorkRest,
} from '../url-encoder/decoder'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

function isValidScheme(value: unknown): value is ShiftScheme {
  if (typeof value === 'string') return isPresetScheme(value)
  return (
    isRecord(value) &&
    value.type === 'custom' &&
    isValidWorkRest(value.workHours) &&
    isValidWorkRest(value.restHours)
  )
}

function isValidConfig(value: unknown): value is ShiftConfiguration {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    isValidScheme(value.scheme) &&
    isValidEntryTime(value.entryTime) &&
    isValidDate(value.cycleStartDate) &&
    isValidColor(value.color) &&
    (value.timeFormat === '12h' || value.timeFormat === '24h' || value.timeFormat === 'military')
  )
}

/**
 * Revisa los turnos guardados antes de usarlos. Los dañados se apartan y siempre queda
 * exactamente un principal al inicio: si no hay ninguno, entra `fallback`.
 * `damaged` avisa que lo guardado no se pudo usar tal cual.
 */
export function readSavedConfigs(
  saved: unknown,
  fallback: ShiftConfiguration
): { configs: ShiftConfiguration[]; damaged: boolean } {
  const list: unknown[] = Array.isArray(saved) ? saved : []
  const valid = list.filter(isValidConfig)
  const main = valid.find((c) => c.isDefault)
  const others = valid.filter((c) => c !== main).map((c) => ({ ...c, isDefault: false }))
  return {
    configs: [main ?? fallback, ...others],
    damaged: !main || valid.length !== list.length,
  }
}
