import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App.tsx'

describe('App', () => {
  it('shows the app name as the main heading (D-12)', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { level: 1, name: 'Gentle Day' }),
    ).toBeInTheDocument()
  })
})
