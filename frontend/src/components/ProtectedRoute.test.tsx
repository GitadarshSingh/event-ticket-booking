import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from '../context/AuthProvider'
import { ProtectedRoute } from './ProtectedRoute'

function renderAt() {
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/private']}>
        <Routes>
          <Route path="/login" element={<p>Login page</p>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/private" element={<p>Secret page</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  )
}

function loginAs(role: 'USER' | 'ADMIN') {
  localStorage.setItem('token', 'test-token')
  localStorage.setItem('user', JSON.stringify({ id: '1', name: 'A', email: 'a@b.com', role }))
}

describe('ProtectedRoute', () => {
  it('redirects to login when not logged in', () => {
    renderAt()
    expect(screen.getByText('Login page')).toBeInTheDocument()
    expect(screen.queryByText('Secret page')).not.toBeInTheDocument()
  })

  it('shows the page when logged in', () => {
    loginAs('USER')
    renderAt()
    expect(screen.getByText('Secret page')).toBeInTheDocument()
  })
})