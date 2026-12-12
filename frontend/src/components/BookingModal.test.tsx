import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { EventItem } from '../types/event'
import { BookingModal } from './BookingModal'

const event: EventItem = {
  id: 'e1',
  eventCode: 'EV1',
  name: 'Rock Night',
  venue: 'City Hall',
  category: 'concert',
  dateTime: '2099-01-01T19:00:00Z',
  ticketPrice: 499,
  seatsAvailable: 5,
}

function renderModal() {
  const onConfirm = vi.fn().mockResolvedValue(undefined)
  const onClose = vi.fn()
  render(<BookingModal event={event} onConfirm={onConfirm} onClose={onClose} />)
  return { onConfirm, onClose }
}

async function enterTickets(value: string) {
  const input = screen.getByLabelText('Tickets')
  await userEvent.clear(input)
  if (value) await userEvent.type(input, value)
}

const confirmButton = () => screen.getByRole('button', { name: 'Confirm booking' })

describe('BookingModal', () => {
  it('starts with 1 ticket', () => {
    renderModal()
    expect(screen.getByLabelText('Tickets')).toHaveValue(1)
    expect(screen.getByText('Total: ₹499')).toBeInTheDocument()
  })

  it('updates the total live', async () => {
    renderModal()
    await enterTickets('3')
    expect(screen.getByText('Total: ₹1497')).toBeInTheDocument()
  })

  it.each(['', '0', '6', '1.5'])('does not allow "%s" tickets', async (value) => {
    renderModal()
    await enterTickets(value)
    expect(screen.getByText('Enter a whole number from 1 to 5')).toBeInTheDocument()
    expect(confirmButton()).toBeDisabled()
  })

  it('confirms with the chosen number', async () => {
    const { onConfirm } = renderModal()
    await enterTickets('5')
    await userEvent.click(confirmButton())
    expect(onConfirm).toHaveBeenCalledWith(5)
  })

  it('closes on Cancel', async () => {
    const { onClose } = renderModal()
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onClose).toHaveBeenCalled()
  })
})