import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AdminRoute } from '../components/AdminRoute'
import { AuthContext } from '../context/AuthContext'
import { AdminPage } from './AdminPage'

type Role = 'USER' | 'ADMIN'

function renderAdmin(role: Role | null) {
  const user =
    role === null
      ? null
      : { id: 'u1', name: 'Test', email: 't@t.com', role, createdAt: '2030-01-01T00:00:00.000Z' }

  return render(
    <AuthContext.Provider value={{ user, login: vi.fn(), logout: vi.fn() } as never}>
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route path="/login" element={<div>Login page</div>} />
          <Route path="/" element={<div>Home page</div>} />
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminPage />} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Admin page access', () => {
  it('blocks a normal USER and sends them to home', () => {
    vi.stubGlobal('fetch', vi.fn())
    renderAdmin('USER')
    expect(screen.getByText('Home page')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /admin/i })).not.toBeInTheDocument()
  })

  it('sends a logged-out visitor to login', () => {
    vi.stubGlobal('fetch', vi.fn())
    renderAdmin(null)
    expect(screen.getByText('Login page')).toBeInTheDocument()
  })

  it('shows the admin page to an ADMIN', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ events: [] }),
      }),
    )
    renderAdmin('ADMIN')
    expect(await screen.findByRole('heading', { name: /admin/i })).toBeInTheDocument()
  })
})