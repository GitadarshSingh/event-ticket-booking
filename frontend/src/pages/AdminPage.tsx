import { useEffect, useState } from 'react'
import { api } from '../api/client'
import type { EventItem } from '../types/event'

export function AdminPage() {
  const [events, setEvents] = useState<EventItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false

    api<{ events: EventItem[] }>('/events')
      .then((data) => {
        if (!ignore) setEvents(data.events)
      })
      .catch((err: Error) => {
        if (!ignore) setError(err.message)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [])

  return (
    <main className="mx-auto max-w-5xl p-4">
      <h1 className="mb-4 text-2xl font-semibold text-gray-900">Admin</h1>

      {loading ? (
        <p className="text-gray-600">{'Loading events\u2026'}</p>
      ) : error ? (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-red-700">{error}</p>
      ) : events.length === 0 ? (
        <p className="text-gray-600">No events yet</p>
      ) : (
        <ul className="divide-y divide-gray-200 rounded-md border border-gray-200">
          {events.map((event) => (
            <li key={event.id} className="p-3">
              <span className="font-medium text-gray-900">{event.name}</span>{' '}
              <span className="text-sm text-gray-600">({event.eventCode})</span>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}