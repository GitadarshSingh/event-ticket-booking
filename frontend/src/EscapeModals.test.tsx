import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BookingModal } from './components/BookingModal'
import { AdminPage } from './pages/AdminPage'
import { MyBookings } from './pages/MyBookings'

const event = {
  id: 'e1',
  eventCode: 'EVT001',
  name: 'Rock Night',
  venue: 'City Stadium',
  category: 'concert' as const,
  dateTime: '2030-01-01T12:30:00.000Z',
  ticketPrice: 500,
  seatsAvailable: 100,
}

const booking = {
  id: 'b1',
  status: 'CONFIRMED',
  tickets: 2,
  totalPrice: 1000,
  bookedAt: '2026-12-01T10:00:00.000Z',
  event,
}

function stubFetch() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => ({
      ok: true,
      status: 200,
      json: async () => (String(url).includes('/bookings') ? { bookings: [booking] } : { events: [event] }),
    })),
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Escape closes dialogs', () => {
  it('BookingModal', async () => {
    const onClose = vi.fn()
    render(<BookingModal event={event} onConfirm={vi.fn()} onClose={onClose} />)
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('MyBookings cancel dialog', async () => {
    stubFetch()
    render(
      <MemoryRouter>
        <MyBookings />
      </MemoryRouter>,
    )
    fireEvent.click(await screen.findByRole('button', { name: 'Cancel booking' }))
    expect(screen.getByText('Cancel this booking?')).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByText('Cancel this booking?')).not.toBeInTheDocument()
  })

  it('Admin delete box', async () => {
    stubFetch()
    render(<AdminPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Delete Rock Night' }))
    expect(screen.getByText('Delete Rock Night?')).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByText('Delete Rock Night?')).not.toBeInTheDocument()
  })

  it('Admin seats box', async () => {
    stubFetch()
    render(<AdminPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Add seats to Rock Night' }))
    expect(screen.getByLabelText('Seats to add')).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByLabelText('Seats to add')).not.toBeInTheDocument()
  })
})