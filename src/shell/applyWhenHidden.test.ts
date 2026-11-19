import { afterEach, describe, expect, it, vi } from 'vitest'
import { applyWhenHidden } from './applyWhenHidden.ts'

function setVisibility(state: DocumentVisibilityState) {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => state,
  })
}

afterEach(() => {
  setVisibility('visible')
})

describe('applyWhenHidden (NFR-1.c: an update never interrupts the owner)', () => {
  it('applies at once when the app is already in the background', () => {
    setVisibility('hidden')
    const apply = vi.fn()

    applyWhenHidden(document, apply)

    expect(apply).toHaveBeenCalledOnce()
  })

  it('waits while the app is in use, then applies once when it is hidden', () => {
    setVisibility('visible')
    const apply = vi.fn()

    applyWhenHidden(document, apply)
    document.dispatchEvent(new Event('visibilitychange'))
    expect(apply).not.toHaveBeenCalled()

    setVisibility('hidden')
    document.dispatchEvent(new Event('visibilitychange'))
    document.dispatchEvent(new Event('visibilitychange'))
    expect(apply).toHaveBeenCalledOnce()
  })
})
