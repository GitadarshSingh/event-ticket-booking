import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { AuthContext } from '../context/AuthContext'
import { Navbar } from './Navbar'

const user = { id: '1', name: 'Asha', email: 'a@b.com', role: 'USER' as const }

function renderNavbar(path = '/') {
  return render(
    <AuthContext.Provider value={{ user, login: vi.fn(), logout: vi.fn() }}>
      <MemoryRouter initialEntries={[path]}>
        <Navbar />
      </MemoryRouter>
    </AuthContext.Provider>,
  )
}

describe('Navbar accessibility', () => {
  it('labels the navigation landmark', () => {
    renderNavbar()
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
  })

  it('links the menu button to the menu it controls', () => {
    renderNavbar()
    const button = screen.getByRole('button', { name: 'Toggle menu' })
    expect(button).toHaveAttribute('aria-controls', 'nav-menu')
    expect(document.getElementById('nav-menu')).toBeInTheDocument()
  })

  it('updates aria-expanded when the menu is toggled', async () => {
    renderNavbar()
    const button = screen.getByRole('button', { name: 'Toggle menu' })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(button)
    expect(button).toHaveAttribute('aria-expanded', 'true')
  })

  it('marks the current page link with aria-current', () => {
    renderNavbar('/bookings')
    expect(screen.getByRole('link', { name: 'My Bookings' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current')
  })
})