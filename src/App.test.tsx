import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App.tsx'

const PLACE_NAMES = ['Today', 'Ideas', 'Journey', 'Settings']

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

  it('NFR-1.c shows a calm note after an update, which can be closed', async () => {
    const user = userEvent.setup()
    render(<App updated />)

    const note = screen.getByRole('status')
    expect(note).toHaveTextContent(
      'Gentle Day was updated. Everything you saved is still here.',
    )

    await user.click(screen.getByRole('button', { name: 'Close the note' }))

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('NFR-1.c shows no update note when nothing was updated', () => {
    render(<App updated={false} />)

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
