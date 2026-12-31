import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { describeShiftStatus } from '@/core/shift-format/shift-format'
import type { ShiftStatusMessageKey } from '@/core/shift-format/shift-format'
import type { ShiftStatus, ShiftScheme } from '@/core/shift-calculator/types'
import { useConfigStore } from '@/stores/config-store'

/** Color del letrero: entras, sales, las dos cosas el mismo día, o libre. */
export type Tone = 'entry' | 'exit' | 'both' | 'free'

const TONE: Record<ShiftStatusMessageKey, Tone> = {
  entry: 'entry',
  onDuty: 'entry',
  exit: 'exit',
  entryExit: 'both',
  exitEntry: 'both',
  offDuty: 'free',
}

export function toneOf(status: ShiftStatus): Tone {
  return TONE[describeShiftStatus(status, '24h').key]
}

export function schemeLabel(scheme: ShiftScheme): string {
  return typeof scheme === 'string' ? scheme : `${scheme.workHours}x${scheme.restHours}`
}

/** El turno de la persona. La versión básica solo usa la configuración principal. */
export function useMyShift() {
  return useConfigStore((s) => s.configs.find((c) => c.isDefault)!)
}

/** Hay varios turnos guardados y la persona aún no ha dicho cuál es el suyo. */
export function useMustChoose() {
  return useConfigStore(
    (s) => s.configs.length > 1 && !s.configs.find((c) => c.isDefault)!.isChosen
  )
}

/** Fecha ISO con un patrón de date-fns en español. */
export function formatDate(date: string, pattern: string): string {
  const [y, m, d] = date.split('-').map(Number)
  return format(new Date(y, m - 1, d), pattern, { locale: es })
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}
