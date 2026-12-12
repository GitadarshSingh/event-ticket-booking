import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AdminPage } from './AdminPage'

function mockApi(postResponse: { ok: boolean; status: number; json: () => Promise<unknown> }) {
  const fn = vi.fn(async (_url: string, init?: RequestInit) => {
    if (init?.method === 'POST') return postResponse
    return { ok: true, status: 200, json: async () => ({ events: [] }) }
  })
  vi.stubGlobal('fetch', fn)
  return fn
}

function fillForm() {
  fireEvent.change(screen.getByLabelText('Event code'), { target: { value: 'EVT001' } })
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Rock Night' } })
  fireEvent.change(screen.getByLabelText('Venue'), { target: { value: 'City Stadium' } })
  fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'concert' } })
  fireEvent.change(screen.getByLabelText('Date and time'), { target: { value: '2030-01-01T18:00' } })
  fireEvent.change(screen.getByLabelText('Ticket price'), { target: { value: '500' } })
  fireEvent.change(screen.getByLabelText('Seats available'), { target: { value: '100' } })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Admin add event form', () => {
  it('shows all the form fields and the Add event button', async () => {
    mockApi({ ok: true, status: 201, json: async () => ({}) })
    render(<AdminPage />)
    expect(await screen.findByLabelText('Event code')).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toBeInTheDocument()
    expect(screen.getByLabelText('Venue')).toBeInTheDocument()
    expect(screen.getByLabelText('Category')).toBeInTheDocument()
    expect(screen.getByLabelText('Date and time')).toBeInTheDocument()
    expect(screen.getByLabelText('Ticket price')).toBeInTheDocument()
    expect(screen.getByLabelText('Seats available')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Add event' })).toBeInTheDocument()
  })

  it('shows validation errors and does not call the server when the form is empty', async () => {
    const fn = mockApi({ ok: true, status: 201, json: async () => ({}) })
    render(<AdminPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Add event' }))
    expect(screen.getByText('Event code is required')).toBeInTheDocument()
    expect(screen.getByText('Name is required')).toBeInTheDocument()
    expect(fn.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(false)
  })

  it('sends the event to the server and shows a success message', async () => {
    const fn = mockApi({ ok: true, status: 201, json: async () => ({ event: {} }) })
    render(<AdminPage />)
    await screen.findByLabelText('Event code')
    fillForm()
    fireEvent.click(screen.getByRole('button', { name: 'Add event' }))

    expect(await screen.findByText('Event added')).toBeInTheDocument()

    const post = fn.mock.calls.find(([, init]) => init?.method === 'POST')
    expect(post).toBeDefined()
    expect(post![0]).toMatch(/\/events$/)
    expect(JSON.parse(String(post![1]?.body))).toEqual({
      eventCode: 'EVT001',
      name: 'Rock Night',
      venue: 'City Stadium',
      category: 'concert',
      dateTime: new Date('2030-01-01T18:00').toISOString(),
      ticketPrice: 500,
      seatsAvailable: 100,
    })
  })

  it('shows the backend error clearly, like a duplicate event code', async () => {
    mockApi({ ok: false, status: 409, json: async () => ({ error: 'Event code already exists' }) })
    render(<AdminPage />)
    await screen.findByLabelText('Event code')
    fillForm()
    fireEvent.click(screen.getByRole('button', { name: 'Add event' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Event code already exists')
  })
})