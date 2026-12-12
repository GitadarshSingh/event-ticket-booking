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

function mockApi(deleteResponse: { ok: boolean; status: number; json: () => Promise<unknown> }) {
  const fn = vi.fn(async (_url: string, init?: RequestInit) => {
    if (init?.method === 'DELETE') return deleteResponse
    return { ok: true, status: 200, json: async () => ({ events: [existing] }) }
  })
  vi.stubGlobal('fetch', fn)
  return fn
}

const noContent = { ok: true, status: 204, json: async () => ({}) }

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Admin delete event', () => {
  it('asks for confirmation and does not delete yet', async () => {
    const fn = mockApi(noContent)
    render(<AdminPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Delete Rock Night' }))

    expect(screen.getByText('Delete Rock Night?')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Yes, delete' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'No, keep it' })).toBeInTheDocument()
    expect(fn.mock.calls.some(([, init]) => init?.method === 'DELETE')).toBe(false)
  })

  it('does not delete when the admin chooses to keep the event', async () => {
    const fn = mockApi(noContent)
    render(<AdminPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Delete Rock Night' }))
    fireEvent.click(screen.getByRole('button', { name: 'No, keep it' }))

    expect(screen.queryByText('Delete Rock Night?')).not.toBeInTheDocument()
    expect(fn.mock.calls.some(([, init]) => init?.method === 'DELETE')).toBe(false)
  })

  it('sends a DELETE after confirmation and shows a success message', async () => {
    const fn = mockApi(noContent)
    render(<AdminPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Delete Rock Night' }))
    fireEvent.click(screen.getByRole('button', { name: 'Yes, delete' }))

    expect(await screen.findByText('Event deleted')).toBeInTheDocument()

    const del = fn.mock.calls.find(([, init]) => init?.method === 'DELETE')
    expect(del).toBeDefined()
    expect(del![0]).toMatch(/\/events\/e1$/)
  })

  it('shows the backend error when the delete fails', async () => {
    mockApi({ ok: false, status: 404, json: async () => ({ error: 'Event not found' }) })
    render(<AdminPage />)
    fireEvent.click(await screen.findByRole('button', { name: 'Delete Rock Night' }))
    fireEvent.click(screen.getByRole('button', { name: 'Yes, delete' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Event not found')
  })
})