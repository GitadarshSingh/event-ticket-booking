import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AdminPage } from './AdminPage'

const existing = {
  id: 'e1',
  eventCode: 'EVT001',
  name: 'Rock Night',
  venue: 'City Stadium',
  category: 'concert',
  dateTime: '2030-01-01T12:30:00.000Z',
  ticketPrice: 500,
  seatsAvailable: 100,
}

function mockApi(postResponse: { ok: boolean; status: number; json: () => Promise<unknown> }) {
  const fn = vi.fn(async (_url: string, init?: RequestInit) => {
    if (init?.method === 'POST') return postResponse
    return { ok: true, status: 200, json: async () => ({ events: [existing] }) }
  })
  vi.stubGlobal('fetch', fn)
  return fn
}

const okResponse = { ok: true, status: 200, json: async () => ({ event: { ...existing, seatsAvailable: 150 } }) }

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Admin add seats', () => {
  it('opens a seats box when Add seats is clicked', async () => {
    mockApi(okResponse)
    render(<AdminPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Add seats to Rock Night' }))

    expect(screen.getByLabelText('Seats to add')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Confirm add seats' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancel seats' })).toBeInTheDocument()
  })

  it('shows a validation error and does not call the server for invalid seats', async () => {
    const fn = mockApi(okResponse)
    render(<AdminPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Add seats to Rock Night' }))
    fireEvent.change(screen.getByLabelText('Seats to add'), { target: { value: '0' } })
    fireEvent.click(screen.getByRole('button', { name: 'Confirm add seats' }))

    expect(screen.getByText('Seats must be a whole number, 1 or more')).toBeInTheDocument()
    expect(fn.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(false)
  })

  it('sends the seats to the server and shows a success message', async () => {
    const fn = mockApi(okResponse)
    render(<AdminPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Add seats to Rock Night' }))
    fireEvent.change(screen.getByLabelText('Seats to add'), { target: { value: '50' } })
    fireEvent.click(screen.getByRole('button', { name: 'Confirm add seats' }))

    expect(await screen.findByText('Seats added')).toBeInTheDocument()

    const post = fn.mock.calls.find(([, init]) => init?.method === 'POST')
    expect(post).toBeDefined()
    expect(post![0]).toMatch(/\/events\/e1\/add-seats$/)
    expect(JSON.parse(String(post![1]?.body))).toEqual({ seats: 50 })
  })

  it('shows the backend error when adding seats fails', async () => {
    mockApi({ ok: false, status: 404, json: async () => ({ error: 'Event not found' }) })
    render(<AdminPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Add seats to Rock Night' }))
    fireEvent.change(screen.getByLabelText('Seats to add'), { target: { value: '10' } })
    fireEvent.click(screen.getByRole('button', { name: 'Confirm add seats' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Event not found')
  })

  it('closes the seats box when Cancel seats is clicked', async () => {
    mockApi(okResponse)
    render(<AdminPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Add seats to Rock Night' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cancel seats' }))

    expect(screen.queryByLabelText('Seats to add')).not.toBeInTheDocument()
  })
})