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

function mockApi(putResponse: { ok: boolean; status: number; json: () => Promise<unknown> }) {
  const fn = vi.fn(async (_url: string, init?: RequestInit) => {
    if (init?.method === 'PUT') return putResponse
    return { ok: true, status: 200, json: async () => ({ events: [existing] }) }
  })
  vi.stubGlobal('fetch', fn)
  return fn
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Admin edit event', () => {
  it('fills the form with the event values when Edit is clicked', async () => {
    mockApi({ ok: true, status: 200, json: async () => ({ event: existing }) })
    render(<AdminPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Edit Rock Night' }))

    expect(screen.getByLabelText('Event code')).toHaveValue('EVT001')
    expect(screen.getByLabelText('Name')).toHaveValue('Rock Night')
    expect(screen.getByLabelText('Venue')).toHaveValue('City Stadium')
    expect(screen.getByLabelText('Category')).toHaveValue('concert')
    expect(screen.getByLabelText('Ticket price')).toHaveValue(500)
    expect(screen.getByLabelText('Seats available')).toHaveValue(100)
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Add event' })).not.toBeInTheDocument()
  })

  it('sends a PUT to the event and shows a success message', async () => {
    const fn = mockApi({ ok: true, status: 200, json: async () => ({ event: existing }) })
    render(<AdminPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Edit Rock Night' }))
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Rock Night 2' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('Event updated')).toBeInTheDocument()

    const put = fn.mock.calls.find(([, init]) => init?.method === 'PUT')
    expect(put).toBeDefined()
    expect(put![0]).toMatch(/\/events\/e1$/)
    expect(JSON.parse(String(put![1]?.body))).toMatchObject({
      eventCode: 'EVT001',
      name: 'Rock Night 2',
      venue: 'City Stadium',
      category: 'concert',
      ticketPrice: 500,
      seatsAvailable: 100,
    })
  })

  it('shows the backend error when the update fails', async () => {
    mockApi({ ok: false, status: 409, json: async () => ({ error: 'Event code already exists' }) })
    render(<AdminPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Edit Rock Night' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Event code already exists')
  })

  it('goes back to add mode when Cancel is clicked', async () => {
    mockApi({ ok: true, status: 200, json: async () => ({ event: existing }) })
    render(<AdminPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Edit Rock Night' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cancel edit' }))

    expect(screen.getByRole('button', { name: 'Add event' })).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveValue('')
  })
})