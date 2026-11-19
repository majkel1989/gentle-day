import { describe, expect, it, vi } from 'vitest'
import { takeUpdateNotice } from './updateNotice.ts'

function memoryStorage(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial))
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value)
    },
    values,
  }
}

describe('takeUpdateNotice (NFR-1.c)', () => {
  it('says nothing on the very first open and remembers this build', () => {
    const storage = memoryStorage()

    expect(takeUpdateNotice('build-1', () => storage)).toBe(false)
    expect([...storage.values.values()]).toEqual(['build-1'])
  })

  it('says nothing when the build is the same as last time', () => {
    const storage = memoryStorage()
    takeUpdateNotice('build-1', () => storage)

    expect(takeUpdateNotice('build-1', () => storage)).toBe(false)
  })

  it('tells once that the app was updated when a new build opens', () => {
    const storage = memoryStorage()
    takeUpdateNotice('build-1', () => storage)

    expect(takeUpdateNotice('build-2', () => storage)).toBe(true)
    expect(takeUpdateNotice('build-2', () => storage)).toBe(false)
  })

  it('says nothing, and logs why, when storage is not available', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)

    const result = takeUpdateNotice('build-1', () => {
      throw new Error('storage is blocked')
    })

    expect(result).toBe(false)
    expect(warn).toHaveBeenCalledOnce()
    warn.mockRestore()
  })
})
