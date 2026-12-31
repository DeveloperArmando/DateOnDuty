import { resolveScheme } from '../shift-calculator/shift-calculator'
import type { ShiftConfiguration } from '../shift-calculator/types'

/**
 * Hora de pared expresada en minutos: la fecha y hora locales leídas como si fueran
 * UTC. Así un día siempre mide 1440 minutos, igual que en `calculateShiftStatus`.
 */
export type WallMinutes = number

export const MINUTES_PER_DAY = 24 * 60
const MS_PER_MINUTE = 60 * 1000

type Cycle = Pick<ShiftConfiguration, 'scheme' | 'entryTime' | 'cycleStartDate'>

export interface WorkBlock {
  start: WallMinutes
  end: WallMinutes
}

/** "YYYY-MM-DD" (y "HH:mm" opcional) → minutos de pared. */
export function toWall(date: string, time = '00:00'): WallMinutes {
  return Date.parse(`${date}T${time}:00Z`) / MS_PER_MINUTE
}

/** Minutos de pared → "YYYY-MM-DD". */
export function wallDate(wall: WallMinutes): string {
  return new Date(wall * MS_PER_MINUTE).toISOString().slice(0, 10)
}

/** Minutos de pared → "HH:mm". */
export function wallTime(wall: WallMinutes): string {
  return new Date(wall * MS_PER_MINUTE).toISOString().slice(11, 16)
}

/** Suma días a una fecha ISO sin depender de la zona horaria. */
export function shiftDate(date: string, days: number): string {
  return wallDate(toWall(date) + days * MINUTES_PER_DAY)
}

/** Días de calendario de `from` a `to`; negativo si `to` es anterior. */
export function daysBetween(from: string, to: string): number {
  return (toWall(to) - toWall(from)) / MINUTES_PER_DAY
}

/** Último bloque de trabajo que empezó en `wall` o antes. */
export function lastBlock(config: Cycle, wall: WallMinutes): WorkBlock {
  const { workHours, restHours } = resolveScheme(config.scheme)
  const cycle = (workHours + restHours) * 60
  const origin = toWall(config.cycleStartDate, config.entryTime)
  const start = origin + Math.floor((wall - origin) / cycle) * cycle
  return { start, end: start + workHours * 60 }
}

export interface MomentState {
  onDuty: boolean
  /** En turno: el bloque actual. En descanso: el que terminó. */
  current: WorkBlock
  /** El siguiente bloque de trabajo. */
  next: WorkBlock
}

/** Situación en un instante. A la hora exacta de salida ya es descanso. */
export function getMomentState(config: Cycle, wall: WallMinutes): MomentState {
  const { workHours, restHours } = resolveScheme(config.scheme)
  const cycle = (workHours + restHours) * 60
  const current = lastBlock(config, wall)
  return {
    onDuty: wall < current.end,
    current,
    next: { start: current.start + cycle, end: current.end + cycle },
  }
}

/** Primera entrada a partir de `date`, incluido ese día. */
export function nextEntryFrom(config: Cycle, date: string): WorkBlock {
  return getMomentState(config, toWall(date) - 1).next
}

/** Tramo en turno dentro de un rango; 0 es la medianoche del primer día y 1, un día después. */
export interface RangeSegment {
  start: number
  end: number
}

/**
 * Horas en turno de `days` días seguidos desde `firstDate`. Un turno que cruza la
 * medianoche sale como un solo tramo; lo que queda fuera del rango se recorta.
 */
export function getRangeSegments(config: Cycle, firstDate: string, days: number): RangeSegment[] {
  const from = toWall(firstDate)
  const to = from + days * MINUTES_PER_DAY
  const segments: RangeSegment[] = []
  let block = lastBlock(config, from)
  while (block.start < to) {
    if (block.end > from) {
      segments.push({
        start: (Math.max(block.start, from) - from) / MINUTES_PER_DAY,
        end: (Math.min(block.end, to) - from) / MINUTES_PER_DAY,
      })
    }
    block = getMomentState(config, block.start).next
  }
  return segments
}
