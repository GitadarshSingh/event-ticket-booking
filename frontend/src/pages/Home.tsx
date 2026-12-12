import { useEffect, useState, type FormEvent } from 'react'
import { api } from '../api/client'
import { EventCard } from '../components/EventCard'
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
        <p className="text-gray-600">{'Loading events\u2026'}</p>
      ) : error ? (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-red-700">{error}</p>
      ) : events.length === 0 ? (
        <p className="text-gray-600">No events found</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} onBook={() => {}} />
          ))}
        </div>
      )}
    </main>
  )
}