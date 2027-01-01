import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '@/i18n/config'
import { encodeConfig } from '@/core/url-encoder/encoder'
import type { ShiftConfiguration } from '@/core/shift-calculator/types'
import { useConfigStore } from '@/stores/config-store'
import { useUIStore } from '@/stores/ui-store'
import { SharedShiftReceiver } from './SharedShiftReceiver'

const base = useConfigStore.getState().getDefaultConfig()
const own: ShiftConfiguration = {
  ...base,
  scheme: '24x48',
  entryTime: '08:00',
  timeFormat: '12h',
  isExample: undefined,
}
const link = encodeConfig({ ...base, scheme: '12x36', entryTime: '07:00' })

const open = (cfg: string, prefix = '#') =>
  render(
    <MemoryRouter initialEntries={[`/${prefix}cfg=${encodeURIComponent(cfg)}`]}>
      <SharedShiftReceiver />
    </MemoryRouter>
  )
const saved = () => useConfigStore.getState().getDefaultConfig()

describe('SharedShiftReceiver', () => {
  beforeAll(() => {
    // jsdom no implementa <dialog> modal
    HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
      this.open = true
    })
    HTMLDialogElement.prototype.close = vi.fn()
  })
  beforeEach(() => {
    useConfigStore.setState({ configs: [base] })
    useUIStore.setState({ notice: null })
  })

  it('carga el turno directo si solo está el de ejemplo', () => {
    open(link)
    expect(saved()).toMatchObject({ scheme: '12x36', entryTime: '07:00' })
    expect(saved().isExample).toBeUndefined()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('sigue leyendo los enlaces anteriores', () => {
    open(link, '?')
    expect(saved()).toMatchObject({ scheme: '12x36', entryTime: '07:00' })
  })

  it('pregunta antes de reemplazar un turno propio y conserva el formato de hora', () => {
    useConfigStore.setState({ configs: [own] })
    open(link)
    expect(saved().scheme).toBe('24x48')
    fireEvent.click(screen.getByText('Guardarlo como mío'))
    expect(saved()).toMatchObject({ scheme: '12x36', timeFormat: '12h' })
  })

  it('no toca los turnos adicionales de versiones anteriores', () => {
    const extra: ShiftConfiguration = { ...own, id: 'extra', isDefault: false, name: 'Otro' }
    useConfigStore.setState({ configs: [base, extra] })
    open(link)
    expect(useConfigStore.getState().configs[1]).toEqual(extra)
  })

  it('con un enlace dañado avisa y deja el turno igual', () => {
    useConfigStore.setState({ configs: [own] })
    open('no-es-un-turno')
    expect(saved()).toEqual(own)
    expect(useUIStore.getState().notice).toMatch(/no es válido/)
  })
})
