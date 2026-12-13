import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api/client'
import { Skeleton } from '../components/Skeleton'
import { Toast, type ToastData } from '../components/Toast'
import { useEscape } from '../hooks/useEscape'
import type { Booking } from '../types/booking'
import { formatPrice } from '../utils/formatPrice'

const formatDate = (value: string) =>
  new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })

export function MyBookings() {
  const [bookings, setBookings] = useState<Booking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<Booking | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const [toast, setToast] = useState<ToastData | null>(null)
  const [reload, setReload] = useState(0)
  const closeToast = useCallback(() => setToast(null), [])
  const closeDialog = useCallback(() => setSelected(null), [])
  useEscape(closeDialog)

  useEffect(() => {
    api<{ bookings: Booking[] }>('/bookings/me')
      .then((data) => setBookings(data.bookings))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [reload])

  async function cancel(booking: Booking) {
    setCancelling(true)
    try {
      await api(`/bookings/${booking.id}/cancel`, { method: 'POST' })
      setToast({ type: 'success', message: 'Booking cancelled' })
    } catch (err) {
      setToast({ type: 'error', message: err instanceof Error ? err.message : 'Cancel failed' })
    }
    setCancelling(false)
    setSelected(null)
    setReload((n) => n + 1) // list dobara server se lao
  }

  return (
    <main className="mx-auto max-w-3xl p-4">
      <h1 className="mb-4 text-2xl font-semibold text-gray-900">My bookings</h1>

      {loading ? (
        <Skeleton label="Loading bookings" variant="row" count={2} />
      ) : error ? (
        <p role="alert" className="rounded-md bg-red-50 p-3 text-red-700">{error}</p>
      ) : bookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center">
          <p className="font-medium text-gray-900">No bookings yet</p>
          <p className="mt-1 text-sm text-gray-600">Book tickets for an event and they will show up here.</p>
          <Link to="/" className="mt-4 inline-block rounded-md bg-indigo-600 px-4 py-2 font-medium text-white">
            Browse events
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {bookings.map((b) => {
            const confirmed = b.status === 'CONFIRMED'
            const canCancel = confirmed && new Date(b.event.dateTime) > new Date()
            return (
              <li key={b.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-semibold text-gray-900">{b.event.name}</h2>
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${confirmed ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'}`}>
                    {confirmed ? 'Confirmed' : 'Cancelled'}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{b.event.venue}</p>
                <p className="text-sm text-gray-600">{formatDate(b.event.dateTime)}</p>
                <div className="mt-3 flex justify-between text-gray-900">
                  <span>{`${b.tickets} ${b.tickets === 1 ? 'ticket' : 'tickets'}`}</span>
                  <span className="font-semibold">{`Total: ${formatPrice(b.totalPrice)}`}</span>
                </div>
                <p className="mt-1 text-xs text-gray-500">{`Booked on ${formatDate(b.bookedAt)}`}</p>
                {canCancel && (
                  <button type="button" onClick={() => setSelected(b)} className="mt-3 w-full rounded-md border border-red-300 py-2 font-medium text-red-700 hover:bg-red-50 sm:w-auto sm:px-4">
                    Cancel booking
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {selected && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/50 p-4">
          <div role="dialog" aria-modal="true" aria-labelledby="cancel-title" className="w-full max-w-sm rounded-xl bg-white p-5">
            <h2 id="cancel-title" className="text-lg font-semibold text-gray-900">Cancel this booking?</h2>
            <p className="mt-2 text-sm text-gray-600">{`Your booking for ${selected.event.name} will be cancelled.`}</p>
            <div className="mt-4 flex gap-3">
              <button type="button" autoFocus onClick={() => setSelected(null)} className="flex-1 rounded-md border border-gray-300 py-2 font-medium text-gray-700">
                Keep booking
              </button>
              <button type="button" disabled={cancelling} onClick={() => cancel(selected)} className="flex-1 rounded-md bg-red-600 py-2 font-medium text-white disabled:opacity-60">
                Yes, cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {toast && <Toast toast={toast} onClose={closeToast} />}
    </main>
  )
}