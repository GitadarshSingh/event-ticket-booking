import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { EventItem } from '../types/event'
import { EventCard } from './EventCard'

const base: EventItem = {
  id: 'e1',
  eventCode: 'EV1',
  name: 'Rock Night',
  venue: 'City Hall',
  category: 'concert',
  dateTime: '2099-01-01T19:00:00Z',
  ticketPrice: 499,
  seatsAvailable: 12,
}

function renderCard(changes: Partial<EventItem> = {}) {
  const onBook = vi.fn()
  render(<EventCard event={{ ...base, ...changes }} onBook={onBook} />)
  return onBook
}

describe('EventCard', () => {
  it('shows the event details', () => {
    renderCard()
    expect(screen.getByText('Rock Night')).toBeInTheDocument()
    expect(screen.getByText('City Hall')).toBeInTheDocument()
    expect(screen.getByText('concert')).toBeInTheDocument()
    expect(screen.getByText(/499/)).toBeInTheDocument()
    expect(screen.getByText('12 seats left')).toBeInTheDocument()
  })

  it('calls onBook when Book is clicked', async () => {
    const onBook = renderCard()
    await userEvent.click(screen.getByRole('button', { name: 'Book' }))
    expect(onBook).toHaveBeenCalledWith(base)
  })

  it('shows a disabled "Sold out" button when no seats are left', () => {
    renderCard({ seatsAvailable: 0 })
    expect(screen.getByRole('button', { name: 'Sold out' })).toBeDisabled()
  })

  it('shows a disabled "Started" button for a started event', () => {
    renderCard({ dateTime: '2000-01-01T19:00:00Z' })
    expect(screen.getByRole('button', { name: 'Started' })).toBeDisabled()
  })
})