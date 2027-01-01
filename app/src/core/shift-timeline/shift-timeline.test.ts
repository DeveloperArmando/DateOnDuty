import { describe, expect, it } from 'vitest'
import { calculateShiftStatus } from '../shift-calculator/shift-calculator'
import { getDaySegments } from '../shift-format/day-segments'
import type { ShiftConfiguration, ShiftScheme } from '../shift-calculator/types'
import {
  daysBetween,
  getMomentState,
  getRangeSegments,
  nextEntryFrom,
  shiftDate,
  toWall,
  wallDate,
  wallTime,
} from './shift-timeline'

const make = (scheme: ShiftScheme, entryTime: string, cycleStartDate: string) =>
  ({ scheme, entryTime, cycleStartDate }) as ShiftConfiguration

const night = make('12x24', '18:00', '2026-03-10')
const at = (wall: number) => `${wallDate(wall)} ${wallTime(wall)}`

describe('fechas', () => {
  it('suma días cruzando mes, año y 29 de febrero', () => {
    expect(shiftDate('2026-12-31', 1)).toBe('2027-01-01')
    expect(shiftDate('2028-02-28', 1)).toBe('2028-02-29')
    expect(shiftDate('2027-03-01', -1)).toBe('2027-02-28')
  })

  it('cuenta días hacia adelante y hacia atrás', () => {
    expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3)
    expect(daysBetween('2027-01-02', '2026-12-30')).toBe(-3)
  })
})

describe('getMomentState', () => {
  it('en un turno nocturno conserva la entrada de ayer', () => {
    const s = getMomentState(night, toWall('2026-03-11', '02:00'))
    expect(s.onDuty).toBe(true)
    expect(at(s.current.start)).toBe('2026-03-10 18:00')
    expect(at(s.current.end)).toBe('2026-03-11 06:00')
  })

  it('a la hora exacta de entrada está en turno y a la de salida ya descansa', () => {
    expect(getMomentState(night, toWall('2026-03-10', '18:00')).onDuty).toBe(true)
    const out = getMomentState(night, toWall('2026-03-11', '06:00'))
    expect(out.onDuty).toBe(false)
    expect(at(out.next.start)).toBe('2026-03-12 06:00')
  })

  it('funciona antes de la fecha de inicio del ciclo', () => {
    const s = getMomentState(night, toWall('2026-03-10', '17:59'))
    expect(s.onDuty).toBe(false)
    expect(at(s.current.end)).toBe('2026-03-09 18:00')
    expect(at(s.next.start)).toBe('2026-03-10 18:00')
  })
})

describe('nextEntryFrom', () => {
  it('incluye el mismo día, aun con entrada a medianoche', () => {
    expect(at(nextEntryFrom(night, '2026-03-10').start)).toBe('2026-03-10 18:00')
    expect(at(nextEntryFrom(night, '2026-03-11').start)).toBe('2026-03-12 06:00')
    const midnight = make('24x48', '00:00', '2026-03-10')
    expect(at(nextEntryFrom(midnight, '2026-03-10').start)).toBe('2026-03-10 00:00')
  })
})

describe('getRangeSegments', () => {
  it('une en un solo tramo el turno que cruza la medianoche', () => {
    expect(getRangeSegments(night, '2026-03-10', 2)).toEqual([{ start: 0.75, end: 1.25 }])
  })

  it('recorta lo que queda fuera del rango', () => {
    expect(getRangeSegments(night, '2026-03-11', 1)).toEqual([{ start: 0, end: 0.25 }])
  })

  it('suma las mismas horas que el motor de turnos, día por día', () => {
    const schemes: ShiftScheme[] = [
      '12x24',
      '12x36',
      '24x48',
      '48x48',
      { type: 'custom', workHours: 13, restHours: 17 },
    ]
    for (const scheme of schemes) {
      for (const entry of ['00:00', '06:00', '18:30']) {
        const config = make(scheme, entry, '2026-03-10')
        for (let i = -120; i < 280; i++) {
          const day = shiftDate('2026-03-10', i)
          const minutes = getRangeSegments(config, day, 1).reduce(
            (sum, s) => sum + (s.end - s.start) * 1440,
            0
          )
          const expected = getDaySegments(calculateShiftStatus(config, day)).reduce(
            (sum, s) => sum + s.endMin - s.startMin,
            0
          )
          expect(Math.round(minutes), `${JSON.stringify(scheme)} ${entry} ${day}`).toBe(expected)
        }
      }
    }
  })
})
