import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'

const user = { id: '1', name: 'Asha', email: 'a@b.com', role: 'USER' }
const json = (body: unknown) => new Response(JSON.stringify(body))

function renderAt(path: string) {
  window.history.pushState({}, '', path)
  render(<App />)
}

afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
})

describe('App routes', () => {
  it('shows the register page', () => {
    renderAt('/register')
    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument()
  })

  it.each(['/', '/dashboard'])('redirects a logged-out user from %s to login', (path) => {
    renderAt(path)
    expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument()
  })

  it('shows upcoming events after login', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) =>
        url.includes('/auth/login') ? json({ token: 't', user }) : json({ events: [] }),
      ),
    )
    renderAt('/login')
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.com')
    await userEvent.type(screen.getByLabelText('Password'), 'password123')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
    expect(await screen.findByRole('heading', { name: 'Upcoming events' })).toBeInTheDocument()
  })
})