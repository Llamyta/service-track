import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App.tsx'

describe('App', () => {
  it('shows the app name as the main heading', () => {
    render(<App />)

    const heading = screen.getByRole('heading', { level: 1 })

    expect(heading.textContent).toBe('ServiceTrack')
  })
})
