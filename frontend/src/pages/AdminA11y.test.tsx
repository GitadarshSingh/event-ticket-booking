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

function mockApi() {
  const fn = vi.fn(async (_url: string, init?: RequestInit) => {
    if (init?.method === 'POST' && String(_url).endsWith('/events')) {
      return { ok: false, status: 409, json: async () => ({ error: 'Event code already exists' }) }
    }
    if (init?.method === 'POST') {
      return { ok: true, status: 200, json: async () => ({ event: existing }) }
    }
    return { ok: true, status: 200, json: async () => ({ events: [existing] }) }
  })
  vi.stubGlobal('fetch', fn)
  return fn
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Admin form accessibility', () => {
  it('marks an invalid field and links it to its error message', async () => {
    mockApi()
    render(<AdminPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Add event' }))

    const input = screen.getByLabelText('Event code')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-describedby', 'eventCode-error')
    expect(document.getElementById('eventCode-error')).toHaveTextContent('Event code is required')
  })

  it('does not mark valid fields as invalid before submitting', async () => {
    mockApi()
    render(<AdminPage />)
    await screen.findByRole('button', { name: 'Add event' })
    expect(screen.getByLabelText('Event code')).not.toHaveAttribute('aria-invalid', 'true')
  })

  it('clears an old form error after seats are added', async () => {
    mockApi()
    render(<AdminPage />)
    await screen.findByLabelText('Event code')
    fireEvent.change(screen.getByLabelText('Event code'), { target: { value: 'EVT001' } })
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Rock Night' } })
    fireEvent.change(screen.getByLabelText('Venue'), { target: { value: 'City Stadium' } })
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'concert' } })
    fireEvent.change(screen.getByLabelText('Date and time'), { target: { value: '2030-01-01T18:00' } })
    fireEvent.change(screen.getByLabelText('Ticket price'), { target: { value: '500' } })
    fireEvent.change(screen.getByLabelText('Seats available'), { target: { value: '100' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add event' }))
    expect(await screen.findByText('Event code already exists')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Add seats to Rock Night' }))
    fireEvent.change(screen.getByLabelText('Seats to add'), { target: { value: '5' } })
    fireEvent.click(screen.getByRole('button', { name: 'Confirm add seats' }))

    expect(await screen.findByText('Seats added')).toBeInTheDocument()
    expect(screen.queryByText('Event code already exists')).not.toBeInTheDocument()
  })
})