import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useUIStore } from './ui-store'

const view = () => {
  const { currentYear, currentMonth, followsToday } = useUIStore.getState()
  return [currentYear, currentMonth, followsToday]
}

describe('mes a la vista', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 31, 23, 50))
    useUIStore.getState().goToToday()
  })
  afterEach(() => void vi.useRealTimers())

  it('con la app abierta al cambiar de año, avanza desde el mes nuevo', () => {
    expect(view()).toEqual([2026, 11, true])
    vi.setSystemTime(new Date(2027, 0, 1, 0, 5))
    useUIStore.getState().navigateMonth(1)
    expect(view()).toEqual([2027, 1, false])
  })

  it('un mes elegido no se mueve, y volver al actual lo vuelve a seguir', () => {
    useUIStore.getState().setViewDate(2027, 2)
    expect(view()).toEqual([2027, 2, false])
    useUIStore.getState().navigateMonth(-3)
    expect(view()).toEqual([2026, 11, true])
  })
})
