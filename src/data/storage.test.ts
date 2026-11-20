import { describe, expect, it, vi } from 'vitest'
import {
  getStorageStatus,
  requestPersistentStorage,
  type StoragePersistence,
} from './storage.ts'

function fakeStorage(persisted: boolean, grants: boolean): StoragePersistence {
  return {
    persisted: vi.fn(() => Promise.resolve(persisted)),
    persist: vi.fn(() => Promise.resolve(grants)),
  }
}

describe('persistent storage (NFR-5.a)', () => {
  it('NFR-5.a asks the browser to keep the data and reports it as persistent when granted', async () => {
    const storage = fakeStorage(false, true)

    const status = await requestPersistentStorage(storage)

    expect(storage.persist).toHaveBeenCalledOnce()
    expect(status).toBe('persistent')
  })

  it('NFR-5.a reports best-effort when the browser declines', async () => {
    const storage = fakeStorage(false, false)

    expect(await requestPersistentStorage(storage)).toBe('best-effort')
  })

  it('NFR-5.a does not ask again when the data is already persistent', async () => {
    const storage = fakeStorage(true, true)

    expect(await requestPersistentStorage(storage)).toBe('persistent')
    expect(storage.persist).not.toHaveBeenCalled()
  })

  it('NFR-5.a reports unsupported when the browser has no storage manager', async () => {
    // jsdom has no navigator.storage, so the defaults take the "unsupported" path.
    expect(await requestPersistentStorage()).toBe('unsupported')
    expect(await getStorageStatus()).toBe('unsupported')
  })

  it('NFR-5.a a failing request is not fatal: it is logged and reported as best-effort', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const storage: StoragePersistence = {
      persisted: vi.fn(() => Promise.resolve(false)),
      persist: vi.fn(() => Promise.reject(new Error('denied'))),
    }

    expect(await requestPersistentStorage(storage)).toBe('best-effort')
    expect(warn).toHaveBeenCalledOnce()
    warn.mockRestore()
  })

  it('NFR-5.a the status can be read without asking', async () => {
    const storage = fakeStorage(true, false)

    expect(await getStorageStatus(storage)).toBe('persistent')
    expect(storage.persist).not.toHaveBeenCalled()
    expect(await getStorageStatus(fakeStorage(false, true))).toBe('best-effort')
  })
})
