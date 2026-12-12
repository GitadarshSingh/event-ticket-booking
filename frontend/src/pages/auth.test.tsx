import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../context/AuthProvider'
import { Login } from './Login'
import { Register } from './Register'

const user = { id: '1', name: 'Asha', email: 'a@b.com', role: 'USER' }
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })

function renderAt(path: string) {
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<p>Dashboard page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  )
}

async function fillLogin() {
  await userEvent.type(screen.getByLabelText('Email'), 'a@b.com')
  await userEvent.type(screen.getByLabelText('Password'), 'password123')
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
}

afterEach(() => vi.unstubAllGlobals())

describe('Login', () => {
  it('shows validation messages and does not call the server', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    renderAt('/login')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
    expect(screen.getByText('Enter a valid email')).toBeInTheDocument()
    expect(screen.getByText('Enter your password')).toBeInTheDocument()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('shows the server error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({ error: 'Invalid email or password' }, 401)))
    renderAt('/login')
    await fillLogin()
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password')
  })

  it('disables the button while loading', async () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    renderAt('/login')
    await fillLogin()
    expect(screen.getByRole('button', { name: 'Please wait…' })).toBeDisabled()
  })

  it('goes to the dashboard after login', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({ token: 't', user })))
    renderAt('/login')
    await fillLogin()
    expect(await screen.findByText('Dashboard page')).toBeInTheDocument()
  })
})

describe('Register', () => {
  it('shows validation messages', async () => {
    renderAt('/register')
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(screen.getByText('Enter your name')).toBeInTheDocument()
    expect(screen.getByText('Password must be at least 8 characters')).toBeInTheDocument()
  })

  it('registers, logs in and goes to the dashboard', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn()
        .mockResolvedValueOnce(json({ user }, 201))
        .mockResolvedValueOnce(json({ token: 't', user })),
    )
    renderAt('/register')
    await userEvent.type(screen.getByLabelText('Name'), 'Asha')
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.com')
    await userEvent.type(screen.getByLabelText('Password'), 'password123')
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByText('Dashboard page')).toBeInTheDocument()
  })
})