import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'

const json = (body: unknown) => new Response(JSON.stringify(body))

function loginAs(role: 'USER' | 'ADMIN') {
  localStorage.setItem('token', 't')
  localStorage.setItem('user', JSON.stringify({ id: '1', name: 'Asha', email: 'a@b.com', role }))
}

function renderAt(path: string) {
  window.history.pushState({}, '', path)
  render(<App />)
}

afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
})

describe('App /admin route', () => {
  it('shows the real admin page (with the add event form) to an ADMIN', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ events: [] })))
    loginAs('ADMIN')
    renderAt('/admin')
    expect(await screen.findByLabelText('Event code')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add event' })).toBeInTheDocument()
  })

  it('does not show the admin page to a normal USER', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ events: [] })))
    loginAs('USER')
    renderAt('/admin')
    expect(await screen.findByRole('heading', { name: 'Upcoming events' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Event code')).not.toBeInTheDocument()
  })

  it('sends a logged-out visitor to login', () => {
    renderAt('/admin')
    expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument()
  })
})