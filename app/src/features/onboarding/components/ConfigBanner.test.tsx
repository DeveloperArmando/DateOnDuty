import { act, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import '@/i18n/config'
import { useUIStore } from '@/stores/ui-store'
import { ConfigBanner } from './ConfigBanner'

const bannerSeen = () => JSON.parse(localStorage.getItem('dod-onboarding') ?? '{}').bannerSeen

function renderBanner() {
  const onDismiss = vi.fn()
  const view = render(
    <MemoryRouter>
      <ConfigBanner onDismiss={onDismiss} />
    </MemoryRouter>
  )
  return { ...view, onDismiss }
}

describe('ConfigBanner', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
    useUIStore.setState({ onboardingStartTime: null })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('does not crash when the user comes back after the 50 s are over', () => {
    const first = renderBanner()
    first.unmount()
    vi.advanceTimersByTime(60_000)

    const { container, onDismiss } = renderBanner()
    expect(bannerSeen()).toBe(true)

    act(() => {
      vi.advanceTimersByTime(250)
    })
    expect(onDismiss).toHaveBeenCalledTimes(1)
    expect(container.firstChild).toBeNull()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('marks the banner as seen only when the 50 s complete', () => {
    renderBanner()
    act(() => {
      vi.advanceTimersByTime(49_000)
    })
    expect(bannerSeen()).toBeUndefined()

    act(() => {
      vi.advanceTimersByTime(1_000)
    })
    expect(bannerSeen()).toBe(true)
  })

  it('does not mark the banner as seen if it unmounts early', () => {
    const { unmount } = renderBanner()
    vi.advanceTimersByTime(10_000)
    unmount()
    vi.advanceTimersByTime(60_000)
    expect(bannerSeen()).toBeUndefined()
  })
})
