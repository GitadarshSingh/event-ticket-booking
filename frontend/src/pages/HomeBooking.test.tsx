import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Home } from './Home'

const event = {
  id: 'e1',
  eventCode: 'EV1',
  name: 'Rock Night',
  venue: 'City Hall',
  category: 'concert',
  dateTime: '2099-01-01T19:00:00Z',
  ticketPrice: 499,
  seatsAvailable: 12,
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })

async function bookWith(bookResponse: Response) {
  const fetchMock = vi.fn(async (url: string, _options?: RequestInit) =>
    url.endsWith('/book') ? bookResponse : json({ events: [event] }),
  )
  vi.stubGlobal('fetch', fetchMock)
  render(<Home />)
  await userEvent.click(await screen.findByRole('button', { name: 'Book' }))
  await userEvent.click(screen.getByRole('button', { name: 'Confirm booking' }))
  return fetchMock
}

afterEach(() => vi.unstubAllGlobals())

describe('Home booking', () => {
  it('books, shows a success toast and closes the modal', async () => {
    const fetchMock = await bookWith(json({ booking: {} }, 201))

    expect(await screen.findByRole('status')).toHaveTextContent('Booked 1 ticket for Rock Night')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    const call = fetchMock.mock.calls.find(([url]) => url.endsWith('/events/e1/book'))!
    expect(call[1]?.method).toBe('POST')
    expect(call[1]?.body).toBe('{"tickets":1}')
  })

  it('shows an error toast when booking fails', async () => {
    await bookWith(json({ error: 'Not enough seats available' }, 400))

    expect(await screen.findByRole('alert')).toHaveTextContent('Not enough seats available')
  })
})