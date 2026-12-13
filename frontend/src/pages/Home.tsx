import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { api } from '../api/client'
import { BookingModal } from '../components/BookingModal'
import { EventCard } from '../components/EventCard'
import { Skeleton } from '../components/Skeleton'
import { Toast, type ToastData } from '../components/Toast'
import type { EventItem } from '../types/event'

const emptyFilters = { name: '', venue: '', category: '', dateFrom: '', dateTo: '', minPrice: '', maxPrice: '' }

const inputs = [
  { name: 'name', label: 'Name', type: 'text' },
  { name: 'venue', label: 'Venue', type: 'text' },
  { name: 'dateFrom', label: 'From date', type: 'date' },
  { name: 'dateTo', label: 'To date', type: 'date' },
  { name: 'minPrice', label: 'Min price', type: 'number' },
  { name: 'maxPrice', label: 'Max price', type: 'number' },
] as const

const boxClass = 'w-full rounded-md border border-gray-300 px-3 py-2'
const labelClass = 'mb-1 block text-sm font-medium text-gray-700'

export function Home() {
  const [filters, setFilters] = useState(emptyFilters)
  const [query, setQuery] = useState(emptyFilters)
  const [events, setEvents] = useState<EventItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<EventItem | null>(null)
  const [toast, setToast] = useState<ToastData | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  useEffect(() => {
    let ignore = false // purane search ka late jawab ignore karo
    const params = new URLSearchParams(Object.entries(query).filter(([, v]) => v))

    api<{ events: EventItem[] }>(`/events/search?${params}`)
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
  }, [query])

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setQuery({ ...filters })
  }

  async function book(event: EventItem, tickets: number) {
    try {
      await api(`/events/${event.id}/book`, { method: 'POST', body: JSON.stringify({ tickets }) })
      const word = tickets === 1 ? 'ticket' : 'tickets'
      setToast({ type: 'success', message: `Booked ${tickets} ${word} for ${event.name}` })
    } catch (err) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Booking failed' })
    }
    setSelected(null)
    setQuery((q) => ({ ...q })) // seats left dobara server se lao
  }

  const change = (name: string, value: string) => setFilters({ ...filters, [name]: value })

  return (
    <main className="mx-auto max-w-5xl p-4">
      <h1 className="mb-4 text-2xl font-semibold text-gray-900">Upcoming events</h1>

      <form onSubmit={handleSubmit} noValidate className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {inputs.map((f) => (
          <div key={f.name}>
            <label htmlFor={f.name} className={labelClass}>{f.label}</label>
            <input id={f.name} type={f.type} value={filters[f.name]} onChange={(e) => change(f.name, e.target.value)} className={boxClass} />
          </div>
        ))}
        <div>
          <label htmlFor="category" className={labelClass}>Category</label>
          <select id="category" value={filters.category} onChange={(e) => change('category', e.target.value)} className={boxClass}>
            <option value="">All</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>
        </div>
        <button type="submit" className="self-end rounded-md bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700">
          Search
        </button>
      </form>

      {loading ? (
        <Skeleton label="Loading events" />
      ) : error ? (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-red-700">{error}</p>
      ) : events.length === 0 ? (
        <p className="text-gray-600">No events found</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBook={setSelected} />
          ))}
        </div>
      )}

      {selected && (
        <BookingModal event={selected} onConfirm={(tickets) => book(selected, tickets)} onClose={() => setSelected(null)} />
      )}
      {toast && <Toast toast={toast} onClose={closeToast} />}
    </main>
  )
}