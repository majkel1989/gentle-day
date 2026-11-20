import '@testing-library/jest-dom/vitest'
// jsdom has no IndexedDB; this gives the data layer an in-memory one.
import 'fake-indexeddb/auto'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Without Vitest globals, Testing Library cannot register its own cleanup.
afterEach(() => {
  cleanup()
})
