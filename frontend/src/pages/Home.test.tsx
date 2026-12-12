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

function mockFetch(body: unknown, status = 200) {
  const fetchMock = vi.fn(async (_url: string) => new Response(JSON.stringify(body), { status }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => vi.unstubAllGlobals())

describe('Home', () => {
  it('shows loading', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    render(<Home />)
    expect(screen.getByText(/Loading events/)).toBeInTheDocument()
  })

  it('shows the events', async () => {
    mockFetch({ events: [event] })
    render(<Home />)
    expect(await screen.findByText('Rock Night')).toBeInTheDocument()
  })

  it('shows the empty state', async () => {
    mockFetch({ events: [] })
    render(<Home />)
    expect(await screen.findByText('No events found')).toBeInTheDocument()
  })

  it('shows the server error', async () => {
    mockFetch({ error: 'Server down' }, 500)
    render(<Home />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Server down')
  })

  it('sends all filters to the search API', async () => {
    const fetchMock = mockFetch({ events: [] })
    render(<Home />)

    await userEvent.type(screen.getByLabelText('Name'), 'rock')
    await userEvent.type(screen.getByLabelText('Venue'), 'hall')
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'concert')
    await userEvent.type(screen.getByLabelText('From date'), '2099-01-01')
    await userEvent.type(screen.getByLabelText('To date'), '2099-02-01')
    await userEvent.type(screen.getByLabelText('Min price'), '100')
    await userEvent.type(screen.getByLabelText('Max price'), '900')
    await userEvent.click(screen.getByRole('button', { name: 'Search' }))

    const url = fetchMock.mock.lastCall![0]
    expect(url).toContain('/events/search?')
    expect(url).toContain(
      'name=rock&venue=hall&category=concert&dateFrom=2099-01-01&dateTo=2099-02-01&minPrice=100&maxPrice=900',
    )
  })
})