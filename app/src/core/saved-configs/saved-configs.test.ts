import { describe, expect, it } from 'vitest'
import type { ShiftConfiguration } from '../shift-calculator/types'
import { readSavedConfigs } from './saved-configs'

const make = (changes: Partial<ShiftConfiguration> = {}): ShiftConfiguration => ({
  id: 'main',
  isDefault: true,
  name: null,
  scheme: '24x48',
  entryTime: '08:00',
  timeFormat: '12h',
  cycleStartDate: '2026-03-10',
  color: '#3B82F6',
  isActive: true,
  ...changes,
})
const fallback = make({ id: 'example', isExample: true })
const extra = make({ id: 'extra', isDefault: false, name: 'Otro' })

describe('readSavedConfigs', () => {
  it('conserva intactos los turnos de la versión anterior', () => {
    const custom = make({ scheme: { type: 'custom', workHours: 12, restHours: 72 } })
    expect(readSavedConfigs([custom, extra], fallback)).toEqual({
      configs: [custom, extra],
      damaged: false,
    })
  })

  it.each([
    ['nada', undefined],
    ['nulo', null],
    ['lista vacía', []],
    ['elemento nulo', [null]],
    ['rol desconocido', [make({ scheme: '99x99' as never })]],
    ['horas fuera de rango', [make({ scheme: { type: 'custom', workHours: 0, restHours: 24 } })]],
    ['hora inválida', [make({ entryTime: '25:00' })]],
    ['fecha imposible', [make({ cycleStartDate: '2026-02-31' })]],
    ['color inválido', [make({ color: 'red' })]],
    ['formato desconocido', [make({ timeFormat: 'otro' as never })]],
  ])('abre con el de ejemplo si está dañado: %s', (_, saved) => {
    expect(readSavedConfigs(saved, fallback)).toEqual({ configs: [fallback], damaged: true })
  })

  it('conserva un año escrito con dos cifras, que la versión anterior permitía', () => {
    const old = make({ cycleStartDate: '0026-03-10' })
    expect(readSavedConfigs([old], fallback)).toEqual({ configs: [old], damaged: false })
  })

  it('aparta solo el dañado', () => {
    const bad = make({ id: 'bad', isDefault: false, entryTime: '' })
    expect(readSavedConfigs([make(), bad, extra], fallback)).toEqual({
      configs: [make(), extra],
      damaged: true,
    })
  })

  it('sin principal conserva los demás, y deja uno solo si hay dos', () => {
    expect(readSavedConfigs([extra], fallback).configs).toEqual([fallback, extra])
    const second = make({ id: 'second' })
    const { configs } = readSavedConfigs([extra, make(), second], fallback)
    expect(configs.map((c) => [c.id, c.isDefault])).toEqual([
      ['main', true],
      ['extra', false],
      ['second', false],
    ])
  })
})
