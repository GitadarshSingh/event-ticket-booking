import { useState, type FormEvent } from 'react'
import { useEscape } from '../hooks/useEscape'
import type { EventItem } from '../types/event'
import { formatPrice } from '../utils/formatPrice'

type Props = {
  event: EventItem
  onConfirm: (tickets: number) => Promise<void>
  onClose: () => void
}

export function BookingModal({ event, onConfirm, onClose }: Props) {
  const [value, setValue] = useState('1')
  const [loading, setLoading] = useState(false)
  useEscape(onClose)

  const tickets = Number(value)
  const valid = Number.isInteger(tickets) && tickets >= 1 && tickets <= event.seatsAvailable
  const total = valid ? Math.round(tickets * event.ticketPrice * 100) / 100 : 0

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!valid) return
    setLoading(true)
    try {
      await onConfirm(tickets)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/50 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="booking-title" className="w-full max-w-sm rounded-xl bg-white p-5">
        <h2 id="booking-title" className="text-lg font-semibold text-gray-900">{event.name}</h2>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3">
          <div>
            <label htmlFor="tickets" className="mb-1 block text-sm font-medium text-gray-700">Tickets</label>
            <input
              id="tickets"
              type="number"
              min={1}
              max={event.seatsAvailable}
              autoFocus
              value={value}
              onChange={(e) => setValue(e.target.value)}
              aria-invalid={!valid}
              className="w-full rounded-md border border-gray-300 px-3 py-2 aria-invalid:border-red-500"
            />
            {!valid && (
              <p className="mt-1 text-sm text-red-600">{`Enter a whole number from 1 to ${event.seatsAvailable}`}</p>
            )}
          </div>

          <p className="text-lg font-semibold text-gray-900">{`Total: ${formatPrice(total)}`}</p>

          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 rounded-md border border-gray-300 py-2 font-medium text-gray-700">
              Cancel
            </button>
            <button
              type="submit"
              disabled={!valid || loading}
              className="flex-1 rounded-md bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              Confirm booking
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}