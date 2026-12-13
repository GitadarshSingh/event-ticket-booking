import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { api } from '../api/client'
import { Skeleton } from '../components/Skeleton'
import { Toast, type ToastData } from '../components/Toast'
import { useEscape } from '../hooks/useEscape'
import type { EventItem } from '../types/event'
import {
  validateEvent,
  validateSeats,
  type EventFormErrors,
  type EventFormValues,
} from '../utils/validateEvent'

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

// ISO date ko datetime-local input ke format (YYYY-MM-DDTHH:mm, local time) mein badlo
function toLocalInput(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function AdminPage() {
  const [events, setEvents] = useState<EventItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const [form, setForm] = useState<EventFormValues>(emptyForm)
  const [errors, setErrors] = useState<EventFormErrors>({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [deleting, setDeleting] = useState<EventItem | null>(null)
  const [deleteError, setDeleteError] = useState('')
  const [deleteBusy, setDeleteBusy] = useState(false)

  const [seatsFor, setSeatsFor] = useState<EventItem | null>(null)
  const [seatsValue, setSeatsValue] = useState('')
  const [seatsFieldError, setSeatsFieldError] = useState('')
  const [seatsError, setSeatsError] = useState('')
  const [seatsBusy, setSeatsBusy] = useState(false)

  const [toast, setToast] = useState<ToastData | null>(null)
  const closeToast = useCallback(() => setToast(null), [])
  const closeBoxes = useCallback(() => {
    setDeleting(null)
    setDeleteError('')
    setSeatsFor(null)
    setSeatsValue('')
    setSeatsFieldError('')
    setSeatsError('')
  }, [])
  useEscape(closeBoxes)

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

  function startEdit(event: EventItem) {
    setEditingId(event.id)
    setErrors({})
    setFormError('')
    setForm({
      eventCode: event.eventCode,
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: toLocalInput(event.dateTime),
      ticketPrice: String(event.ticketPrice),
      seatsAvailable: String(event.seatsAvailable),
    })
  }

  function cancelEdit() {
    setEditingId(null)
    setErrors({})
    setFormError('')
    setForm(emptyForm)
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setFormError('')
    const found = validateEvent(form)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    const body = JSON.stringify({
      eventCode: form.eventCode.trim(),
      name: form.name.trim(),
      venue: form.venue.trim(),
      category: form.category,
      dateTime: new Date(form.dateTime).toISOString(),
      ticketPrice: Number(form.ticketPrice),
      seatsAvailable: Number(form.seatsAvailable),
    })

    setSaving(true)
    try {
      if (editingId) {
        await api(`/events/${editingId}`, { method: 'PUT', body })
        setToast({ type: 'success', message: 'Event updated' })
      } else {
        await api('/events', { method: 'POST', body })
        setToast({ type: 'success', message: 'Event added' })
      }
      setEditingId(null)
      setForm(emptyForm)
      setReloadKey((k) => k + 1)
    } catch (err) {
      const fallback = editingId ? 'Could not update event' : 'Could not add event'
      setFormError(err instanceof Error ? err.message : fallback)
    } finally {
      setSaving(false)
    }
  }

  function askDelete(event: EventItem) {
    setDeleting(event)
    setDeleteError('')
  }

  function keepEvent() {
    setDeleting(null)
    setDeleteError('')
  }

  async function confirmDelete() {
    if (!deleting) return
    setDeleteBusy(true)
    setDeleteError('')
    try {
      await api(`/events/${deleting.id}`, { method: 'DELETE' })
      if (editingId === deleting.id) cancelEdit()
      setDeleting(null)
      setToast({ type: 'success', message: 'Event deleted' })
      setReloadKey((k) => k + 1)
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Could not delete event')
    } finally {
      setDeleteBusy(false)
    }
  }

  function openSeats(event: EventItem) {
    setSeatsFor(event)
    setSeatsValue('')
    setSeatsFieldError('')
    setSeatsError('')
  }

  function closeSeats() {
    setSeatsFor(null)
    setSeatsValue('')
    setSeatsFieldError('')
    setSeatsError('')
  }

  async function confirmSeats(e: FormEvent) {
    e.preventDefault()
    if (!seatsFor) return
    setSeatsError('')
    const problem = validateSeats(seatsValue)
    setSeatsFieldError(problem ?? '')
    if (problem) return

    setSeatsBusy(true)
    try {
      await api(`/events/${seatsFor.id}/add-seats`, {
        method: 'POST',
        body: JSON.stringify({ seats: Number(seatsValue) }),
      })
      closeSeats()
      setFormError('')
      setToast({ type: 'success', message: 'Seats added' })
      setReloadKey((k) => k + 1)
    } catch (err) {
      setSeatsError(err instanceof Error ? err.message : 'Could not add seats')
    } finally {
      setSeatsBusy(false)
    }
  }

  return (
    <main className="mx-auto max-w-5xl p-4">
      <h1 className="mb-4 text-2xl font-semibold text-gray-900">Admin</h1>

      <form onSubmit={handleSubmit} noValidate className="mb-6 grid gap-3 sm:grid-cols-2">
        {textFields.slice(0, 3).map((f) => (
          <div key={f.name}>
            <label htmlFor={f.name} className={labelClass}>{f.label}</label>
            <input id={f.name} type={f.type} value={form[f.name]} onChange={(e) => change(f.name, e.target.value)} aria-invalid={Boolean(errors[f.name])} aria-describedby={errors[f.name] ? `${f.name}-error` : undefined} className={boxClass} />
            {errors[f.name] && <p id={`${f.name}-error`} className={errorClass}>{errors[f.name]}</p>}
          </div>
        ))}

        <div>
          <label htmlFor="category" className={labelClass}>Category</label>
          <select id="category" value={form.category} onChange={(e) => change('category', e.target.value)} aria-invalid={Boolean(errors.category)} aria-describedby={errors.category ? 'category-error' : undefined} className={boxClass}>
            <option value="">Select category</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>
          {errors.category && <p id="category-error" className={errorClass}>{errors.category}</p>}
        </div>

        {textFields.slice(3).map((f) => (
          <div key={f.name}>
            <label htmlFor={f.name} className={labelClass}>{f.label}</label>
            <input id={f.name} type={f.type} value={form[f.name]} onChange={(e) => change(f.name, e.target.value)} aria-invalid={Boolean(errors[f.name])} aria-describedby={errors[f.name] ? `${f.name}-error` : undefined} className={boxClass} />
            {errors[f.name] && <p id={`${f.name}-error`} className={errorClass}>{errors[f.name]}</p>}
          </div>
        ))}

        <div className="sm:col-span-2">
          {formError && <p role="alert" className="mb-3 rounded-md bg-red-50 p-3 text-red-700">{formError}</p>}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {editingId ? 'Save changes' : 'Add event'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded-md border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel edit
              </button>
            )}
          </div>
        </div>
      </form>

      {deleting && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-4">
          <p className="mb-3 font-medium text-red-800">{`Delete ${deleting.name}?`}</p>
          {deleteError && <p role="alert" className="mb-3 text-red-700">{deleteError}</p>}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={confirmDelete}
              disabled={deleteBusy}
              className="rounded-md bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700 disabled:opacity-50"
            >
              Yes, delete
            </button>
            <button
              type="button"
              onClick={keepEvent}
              className="rounded-md border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 hover:bg-gray-50"
            >
              No, keep it
            </button>
          </div>
        </div>
      )}

      {seatsFor && (
        <form onSubmit={confirmSeats} noValidate className="mb-4 rounded-md border border-indigo-200 bg-indigo-50 p-4">
          <p className="mb-3 font-medium text-indigo-900">{`Add seats to ${seatsFor.name}`}</p>
          {seatsError && <p role="alert" className="mb-3 text-red-700">{seatsError}</p>}
          <label htmlFor="seatsToAdd" className={labelClass}>Seats to add</label>
          <input
            id="seatsToAdd"
            type="number"
            value={seatsValue}
            onChange={(e) => setSeatsValue(e.target.value)}
            className={boxClass}
          />
          {seatsFieldError && <p className={errorClass}>{seatsFieldError}</p>}
          <div className="mt-3 flex gap-2">
            <button
              type="submit"
              disabled={seatsBusy}
              className="rounded-md bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              Confirm add seats
            </button>
            <button
              type="button"
              onClick={closeSeats}
              className="rounded-md border border-gray-300 bg-white px-4 py-2 font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel seats
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <Skeleton label="Loading events" variant="row" count={3} />
      ) : error ? (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-red-700">{error}</p>
      ) : events.length === 0 ? (
        <p className="text-gray-600">No events yet</p>
      ) : (
        <ul className="divide-y divide-gray-200 rounded-md border border-gray-200">
          {events.map((event) => (
            <li key={event.id} className="flex items-center justify-between gap-2 p-3">
              <div>
                <span className="font-medium text-gray-900">{event.name}</span>{' '}
                <span className="text-sm text-gray-600">({event.eventCode})</span>{' '}
                <span className="text-sm text-gray-500">{`${event.seatsAvailable} seats`}</span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => openSeats(event)}
                  aria-label={`Add seats to ${event.name}`}
                  className="rounded-md border border-gray-300 px-3 py-1 text-sm text-gray-700 hover:bg-gray-50"
                >
                  Add seats
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(event)}
                  aria-label={`Edit ${event.name}`}
                  className="rounded-md border border-gray-300 px-3 py-1 text-sm text-gray-700 hover:bg-gray-50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => askDelete(event)}
                  aria-label={`Delete ${event.name}`}
                  className="rounded-md border border-red-300 px-3 py-1 text-sm text-red-700 hover:bg-red-50"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {toast && <Toast toast={toast} onClose={closeToast} />}
    </main>
  )
}
