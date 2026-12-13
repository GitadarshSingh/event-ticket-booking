import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AuthContext } from '../context/AuthContext'
import { AdminPage } from './AdminPage'
import { Home } from './Home'
import { MyBookings } from './MyBookings'

const user = { id: 'u1', name: 'Test', email: 't@t.com', role: 'ADMIN' as const }

function pending() {
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
}

function renderPage(page: React.ReactElement) {
  return render(
    <AuthContext.Provider value={{ user, login: vi.fn(), logout: vi.fn() }}>
      <MemoryRouter>{page}</MemoryRouter>
    </AuthContext.Provider>,
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Loading skeletons', () => {
  it('Home shows event card skeletons while loading', () => {
    pending()
    renderPage(<Home />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading events')
    expect(screen.getAllByTestId('skeleton-item').length).toBeGreaterThan(0)
  })

  it('MyBookings shows row skeletons while loading', () => {
    pending()
    renderPage(<MyBookings />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading bookings')
    expect(screen.getAllByTestId('skeleton-item').length).toBeGreaterThan(0)
  })

  it('Admin shows row skeletons while loading', () => {
    pending()
    renderPage(<AdminPage />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading events')
    expect(screen.getAllByTestId('skeleton-item').length).toBeGreaterThan(0)
  })
})