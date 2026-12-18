import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import App from './App.tsx'
import { recordOpenedDay } from './data/journey.ts'
import { getSetting, setSetting } from './data/settings.ts'
import { resetDb } from './test/resetDb.ts'

const PLACE_NAMES = ['Today', 'Ideas', 'Journey', 'Settings']
const UPDATE_NOTE =
  'Gentle Day was updated. Everything you saved is still here.'

afterEach(() => {
  window.location.hash = ''
})

describe('App shell', () => {
  it('shows the app name as the main heading (D-12)', () => {
    render(<App updated={false} />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Gentle Day' }),
    ).toBeInTheDocument()
  })

  it('opens on Today and links to the four places', () => {
    render(<App updated={false} />)

    const places = screen.getByRole('navigation', { name: 'Places' })
    const links = PLACE_NAMES.map((name) =>
      places.querySelector(`a[href="#/${name.toLowerCase()}"]`),
    )
    expect(links.map((link) => link?.textContent)).toEqual(PLACE_NAMES)
    expect(screen.getByRole('link', { name: 'Today' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(
      screen.getByRole('heading', { level: 2, name: 'Today' }),
    ).toBeInTheDocument()
  })

  it('moves to another place, marks it current and focuses its heading', async () => {
    const user = userEvent.setup()
    render(<App updated={false} />)

    await user.click(screen.getByRole('link', { name: 'Journey' }))

    const heading = await screen.findByRole('heading', {
      level: 2,
      name: 'Journey',
    })
    expect(heading).toHaveFocus()
    expect(screen.getByRole('link', { name: 'Journey' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('link', { name: 'Today' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('opens the place named in the address, and Today for an unknown one', () => {
    window.location.hash = '#/settings'
    const { unmount } = render(<App updated={false} />)
    expect(
      screen.getByRole('heading', { level: 2, name: 'Settings' }),
    ).toBeInTheDocument()
    unmount()

    window.location.hash = '#/somewhere-else'
    render(<App updated={false} />)
    expect(
      screen.getByRole('heading', { level: 2, name: 'Today' }),
    ).toBeInTheDocument()
  })

  it('Settings has no placeholder line, and other places keep their intro', () => {
    window.location.hash = '#/settings'
    const { unmount } = render(<App updated={false} />)
    const heading = screen.getByRole('heading', { level: 2, name: 'Settings' })

    expect(screen.queryByText(/will appear here/)).not.toBeInTheDocument()
    // No empty line is left where it was.
    expect(heading.parentElement?.querySelector('p:empty')).toBeNull()
    unmount()

    window.location.hash = '#/ideas'
    render(<App updated={false} />)
    expect(
      screen.getByText('Small ideas to browse, keep, change or add to.'),
    ).toBeInTheDocument()
  })

  it('NFR-1.c shows a calm note after an update, which can be closed', async () => {
    const user = userEvent.setup()
    render(<App updated />)

    const note = screen.getByText(UPDATE_NOTE)
    expect(note).toHaveAttribute('role', 'status')

    await user.click(screen.getByRole('button', { name: 'Close the note' }))

    expect(screen.queryByText(UPDATE_NOTE)).not.toBeInTheDocument()
  })

  it('NFR-1.c shows no update note when nothing was updated', () => {
    render(<App updated={false} />)

    expect(screen.queryByText(UPDATE_NOTE)).not.toBeInTheDocument()
  })
})

describe('Interview offer (FR-1.a)', () => {
  beforeEach(resetDb)

  it('FR-1.a a first open at Today offers the interview, and one tap lands on Today', async () => {
    const user = userEvent.setup()
    render(<App updated={false} />)

    expect(
      await screen.findByRole('heading', { level: 2, name: 'A few questions' }),
    ).toBeInTheDocument()
    // Not a place of its own in the bar.
    expect(
      screen.queryByRole('link', { name: 'A few questions' }),
    ).not.toBeInTheDocument()

    await user.click(
      await screen.findByRole('button', { name: 'Skip, go to Today' }),
    )

    expect(
      await screen.findByRole('heading', { level: 2, name: 'Today' }),
    ).toBeInTheDocument()
    expect(await getSetting('interviewOffer')).toBe('skipped')
  })

  it('FR-1.a an install in use before the interview existed is offered it too', async () => {
    await recordOpenedDay('2026-12-03')
    render(<App updated={false} />)

    expect(
      await screen.findByRole('heading', { level: 2, name: 'A few questions' }),
    ).toBeInTheDocument()
  })

  it('FR-1.a once skipped or finished, opening the app stays on Today', async () => {
    await setSetting('interviewOffer', 'skipped')
    render(<App updated={false} />)

    await screen.findByRole('region', { name: 'A few ideas' })
    expect(
      screen.getByRole('heading', { level: 2, name: 'Today' }),
    ).toBeInTheDocument()
    expect(window.location.hash).toBe('')
  })

  it('FR-1.a opening another place by its address does not offer it', async () => {
    window.location.hash = '#/journey'
    render(<App updated={false} />)

    // The offer is read from the database; give it time to arrive.
    await getSetting('interviewOffer')
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(
      screen.getByRole('heading', { level: 2, name: 'Journey' }),
    ).toBeInTheDocument()
  })

  it('FR-1.c Settings links to the interview to change the answers', async () => {
    const user = userEvent.setup()
    await setSetting('interviewOffer', 'finished')
    window.location.hash = '#/settings'
    render(<App updated={false} />)

    await user.click(
      await screen.findByRole('link', { name: 'Change your answers' }),
    )

    expect(
      await screen.findByRole('heading', { level: 2, name: 'A few questions' }),
    ).toBeInTheDocument()
  })
})

describe('Settings storage note (NFR-5.a)', () => {
  function stubStorage(persisted: boolean) {
    Object.defineProperty(navigator, 'storage', {
      configurable: true,
      value: {
        persisted: () => Promise.resolve(persisted),
        persist: () => Promise.resolve(persisted),
      },
    })
  }

  afterEach(() => {
    Reflect.deleteProperty(navigator, 'storage')
  })

  it('NFR-5.a says the data is kept safe when the browser granted persistent storage', async () => {
    stubStorage(true)
    window.location.hash = '#/settings'
    render(<App updated={false} />)

    expect(
      await screen.findByText(/Your data is kept safe on this device/),
    ).toBeInTheDocument()
  })

  it('NFR-5.a says plainly when the browser has not promised to keep the data', async () => {
    stubStorage(false)
    window.location.hash = '#/settings'
    render(<App updated={false} />)

    expect(
      await screen.findByText(/The browser may clear it if space runs low/),
    ).toBeInTheDocument()
  })

  it('NFR-5.a says so when the browser cannot tell', async () => {
    window.location.hash = '#/settings'
    render(<App updated={false} />)

    expect(
      await screen.findByText(/cannot say whether your data is kept safe/),
    ).toBeInTheDocument()
  })

  it('NFR-5.a shows the note in Settings only', async () => {
    const user = userEvent.setup()
    stubStorage(true)
    window.location.hash = '#/settings'
    render(<App updated={false} />)
    await screen.findByText(/Your data is kept safe on this device/)

    await user.click(screen.getByRole('link', { name: 'Today' }))

    expect(
      screen.queryByText(/Your data is kept safe on this device/),
    ).not.toBeInTheDocument()
  })
})
