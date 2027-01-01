import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '@/i18n/config'
import type { ShiftScheme } from '@/core/shift-calculator/types'
import { useConfigStore } from '@/stores/config-store'
import TodayPage from './TodayPage'

const base = useConfigStore.getState().getDefaultConfig()

function sign(scheme: ShiftScheme, now: string) {
  vi.setSystemTime(new Date(now))
  useConfigStore.setState({
    configs: [{ ...base, scheme, entryTime: '06:00', cycleStartDate: '2026-03-10' }],
  })
  render(<TodayPage />, { wrapper: MemoryRouter })
  const title = screen.getByRole('heading', { level: 1 })
  return [title.textContent, title.closest('section')?.className.replace('rd-sign rd-', '')]
}

describe('letrero de Hoy', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => void vi.useRealTimers())

  // 12x24: 10-mar 06:00–18:00; 11-mar 18:00 → 12-mar 06:00
  it.each([
    ['entra y sale el mismo día, antes de entrar', '2026-03-10T05:00', 'Hoy entras', 'both'],
    ['entra y sale el mismo día, trabajando', '2026-03-10T12:00', 'En turno', 'both'],
    ['entra y sale el mismo día, ya salió', '2026-03-10T23:00', 'Ya saliste', 'both'],
    ['día que entra, antes', '2026-03-11T10:00', 'Hoy entras', 'entry'],
    ['día que entra, trabajando', '2026-03-11T20:00', 'En turno', 'entry'],
    ['día que sale, trabajando', '2026-03-12T05:00', 'En turno', 'exit'],
    ['día que sale, ya salió', '2026-03-12T09:00', 'Ya saliste', 'exit'],
  ])('%s', (_, now, title, tone) => {
    expect(sign('12x24', now)).toEqual([title, tone])
  })

  it('un día sin entrada ni salida dice que descansa', () => {
    expect(sign('24x48', '2026-03-12T12:00')).toEqual(['Descansas', 'free'])
  })
})
