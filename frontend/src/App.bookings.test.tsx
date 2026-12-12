import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'

function renderAt(path: string) {
  window.history.pushState({}, '', path)
  render(<App />)
}

afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
})

describe('My Bookings route', () => {
  it('redirects a logged-out user to login', () => {
    renderAt('/bookings')
    expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'My Bookings' })).not.toBeInTheDocument()
  })

  it('opens from the navbar for a logged-in user', async () => {
    localStorage.setItem('token', 't')
    localStorage.setItem('user', JSON.stringify({ id: '1', name: 'Asha', email: 'a@b.com', role: 'USER' }))
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        new Response(JSON.stringify(url.includes('/bookings/me') ? { bookings: [] } : { events: [] })),
      ),
    )
    renderAt('/')
    await userEvent.click(screen.getByRole('link', { name: 'My Bookings' }))
    expect(await screen.findByRole('heading', { name: 'My bookings' })).toBeInTheDocument()
  })
})