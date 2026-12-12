import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { api } from '../api/client'
import { Toast, type ToastData } from '../components/Toast'
import type { EventItem } from '../types/event'
import { validateEvent, type EventFormErrors, type EventFormValues } from '../utils/validateEvent'

const emptyForm: EventFormValues = {
  eventCode: '',
  name: '',
  venue: '',
  category: '',
  dateTime: '',
  ticketPrice: '',
  seatsAvailable: '',
}

const textFields = [
  { name: 'eventCode', label: 'Event code', type: 'text' },
  { name: 'name', label: 'Name', type: 'text' },
  { name: 'venue', label: 'Venue', type: 'text' },
  { name: 'dateTime', label: 'Date and time', type: 'datetime-local' },
  { name: 'ticketPrice', label: 'Ticket price', type: 'number' },
  { name: 'seatsAvailable', label: 'Seats available', type: 'number' },
] as const

const boxClass = 'w-full rounded-md border border-gray-300 px-3 py-2'
const labelClass = 'mb-1 block text-sm font-medium text-gray-700'
const errorClass = 'mt-1 text-sm text-red-600'

export function AdminPage() {
  const [events, setEvents] = useState<EventItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const [form, setForm] = useState<EventFormValues>(emptyForm)
  const [errors, setErrors] = useState<EventFormErrors>({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const [toast, setToast] = useState<ToastData | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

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
  }, [reloadKey])

  const change = (name: string, value: string) => setForm({ ...form, [name]: value })

  async function handleAdd(e: FormEvent) {
    e.preventDefault()
    setFormError('')
    const found = validateEvent(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSaving(true)
    try {
      await api('/events', {
        method: 'POST',
        body: JSON.stringify({
          eventCode: form.eventCode.trim(),
          name: form.name.trim(),
          venue: form.venue.trim(),
          category: form.category,
          dateTime: new Date(form.dateTime).toISOString(),
          ticketPrice: Number(form.ticketPrice),
          seatsAvailable: Number(form.seatsAvailable),
        }),
      })
      setToast({ type: 'success', message: 'Event added' })
      setForm(emptyForm)
      setReloadKey((k) => k + 1)
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not add event')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="mx-auto max-w-5xl p-4">
      <h1 className="mb-4 text-2xl font-semibold text-gray-900">Admin</h1>

      <form onSubmit={handleAdd} noValidate className="mb-6 grid gap-3 sm:grid-cols-2">
        {textFields.slice(0, 3).map((f) => (
          <div key={f.name}>
            <label htmlFor={f.name} className={labelClass}>{f.label}</label>
            <input id={f.name} type={f.type} value={form[f.name]} onChange={(e) => change(f.name, e.target.value)} className={boxClass} />
            {errors[f.name] && <p className={errorClass}>{errors[f.name]}</p>}
          </div>
        ))}

        <div>
          <label htmlFor="category" className={labelClass}>Category</label>
          <select id="category" value={form.category} onChange={(e) => change('category', e.target.value)} className={boxClass}>
            <option value="">Select category</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>
          {errors.category && <p className={errorClass}>{errors.category}</p>}
        </div>

        {textFields.slice(3).map((f) => (
          <div key={f.name}>
            <label htmlFor={f.name} className={labelClass}>{f.label}</label>
            <input id={f.name} type={f.type} value={form[f.name]} onChange={(e) => change(f.name, e.target.value)} className={boxClass} />
            {errors[f.name] && <p className={errorClass}>{errors[f.name]}</p>}
          </div>
        ))}

        <div className="sm:col-span-2">
          {formError && <p role="alert" className="mb-3 rounded-md bg-red-50 p-3 text-red-700">{formError}</p>}
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            Add event
          </button>
        </div>
      </form>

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

      {toast && <Toast toast={toast} onClose={closeToast} />}
    </main>
  )
}