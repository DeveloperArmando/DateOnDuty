import { beforeEach, describe, expect, it } from 'vitest'
import type { ShiftConfiguration } from '@/core/shift-calculator/types'
import { useConfigStore } from './config-store'

const main: ShiftConfiguration = {
  id: 'main',
  isDefault: true,
  name: null,
  scheme: '24x48',
  entryTime: '08:00',
  timeFormat: '12h',
  cycleStartDate: '2026-03-10',
  color: '#3B82F6',
  isActive: true,
}
const extra: ShiftConfiguration = { ...main, id: 'extra', isDefault: false, name: 'Otro' }

const load = async (configs: unknown, version = 0) => {
  localStorage.setItem('dod-configs', JSON.stringify({ state: { configs }, version }))
  await useConfigStore.persist.rehydrate()
  return useConfigStore.getState()
}

describe('turnos guardados', () => {
  beforeEach(() => localStorage.clear())

  it('abre los de la versión anterior y permite elegir el propio sin perder el otro', async () => {
    const store = await load([main, extra])
    expect(store.configs).toEqual([main, extra])
    store.chooseShift('extra', 'Turno anterior')
    expect(useConfigStore.getState().configs).toMatchObject([
      { id: 'extra', isDefault: true, isChosen: true },
      { id: 'main', isDefault: false, name: 'Turno anterior' },
    ])
  })

  it('confirma el que ya era principal', async () => {
    const store = await load([main, extra])
    store.chooseShift('main', 'Turno anterior')
    expect(useConfigStore.getState().configs).toMatchObject([{ id: 'main', isChosen: true }, extra])
  })

  it('conserva el turno guardado con otro número de versión', async () => {
    expect((await load([main], 7)).configs).toEqual([main])
  })

  it('guarda una copia si estaba dañado', async () => {
    const { configs } = await load([{ ...main, scheme: '99x99' }])
    expect(configs).toMatchObject([{ isDefault: true }])
    expect(localStorage.getItem('dod-configs-backup')).toContain('99x99')
  })
})
