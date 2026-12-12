import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Booking } from '../types/booking'
import { MyBookings } from './MyBookings'

const booking: Booking = {
  id: 'b1',
  tickets: 2,
  totalPrice: 998,
  status: 'CONFIRMED',
  bookedAt: '2026-12-01T10:00:00Z',
  event: {
    id: 'e1',
    eventCode: 'EV1',
    name: 'Rock Night',
    venue: 'City Hall',
    category: 'concert',
    dateTime: '2099-01-01T19:00:00Z',
    ticketPrice: 499,
    seatsAvailable: 12,
  },
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })

function renderPage(bookings: Booking[], cancelError = '') {
  let list = bookings
  const fetchMock = vi.fn(async (url: string, _options?: RequestInit) => {
    if (!url.endsWith('/cancel')) return json({ bookings: list })
    if (cancelError) return json({ error: cancelError }, 400)
    list = list.map((b) => ({ ...b, status: 'CANCELLED' as const }))
    return json({ booking: list[0] })
  })
  vi.stubGlobal('fetch', fetchMock)
  render(
    <MemoryRouter>
      <MyBookings />
    </MemoryRouter>,
  )
  return fetchMock
}

async function cancelAndConfirm() {
  await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }))
  await userEvent.click(screen.getByRole('button', { name: 'Yes, cancel' }))
}

afterEach(() => vi.unstubAllGlobals())

describe('MyBookings', () => {
  it('shows the booking details', async () => {
    renderPage([booking])
    expect(await screen.findByText('Rock Night')).toBeInTheDocument()
    expect(screen.getByText('City Hall')).toBeInTheDocument()
    expect(screen.getByText(/2099/)).toBeInTheDocument()
    expect(screen.getByText('2 tickets')).toBeInTheDocument()
    expect(screen.getByText('Total: ₹998')).toBeInTheDocument()
    expect(screen.getByText(/Booked on/)).toBeInTheDocument()
    expect(screen.getByText('Confirmed')).toBeInTheDocument()
  })

  it.each([
    ['cancelled', { ...booking, status: 'CANCELLED' as const }],
    ['started', { ...booking, event: { ...booking.event, dateTime: '2000-01-01T19:00:00Z' } }],
  ])('has no Cancel button for a %s booking', async (_label, item) => {
    renderPage([item])
    await screen.findByText('Rock Night')
    expect(screen.queryByRole('button', { name: 'Cancel booking' })).not.toBeInTheDocument()
  })

  it('shows the empty state', async () => {
    renderPage([])
    expect(await screen.findByText('No bookings yet')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Browse events' })).toHaveAttribute('href', '/')
  })

  it('does not cancel if the user keeps the booking', async () => {
    const fetchMock = renderPage([booking])
    await userEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }))
    await userEvent.click(screen.getByRole('button', { name: 'Keep booking' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('cancels after confirmation and shows success', async () => {
    const fetchMock = renderPage([booking])
    await cancelAndConfirm()
    expect(await screen.findByRole('status')).toHaveTextContent('Booking cancelled')
    expect(await screen.findByText('Cancelled')).toBeInTheDocument()
    const call = fetchMock.mock.calls.find(([url]) => url.endsWith('/bookings/b1/cancel'))!
    expect(call[1]?.method).toBe('POST')
  })

  it('shows an error when cancel fails', async () => {
    renderPage([booking], 'Event has already started')
    await cancelAndConfirm()
    expect(await screen.findByRole('alert')).toHaveTextContent('Event has already started')
  })
})