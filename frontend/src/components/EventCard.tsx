import type { EventItem } from '../types/event'
import { formatPrice } from '../utils/formatPrice'

type Props = {
  event: EventItem
  onBook: (event: EventItem) => void
}

export function EventCard({ event, onBook }: Props) {
  const started = new Date(event.dateTime) <= new Date()
  const soldOut = event.seatsAvailable === 0
  const label = started ? 'Started' : soldOut ? 'Sold out' : 'Book'

  return (
    <article className="flex flex-col rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <span className="self-start rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium capitalize text-indigo-700">
        {event.category}
      </span>
      <h2 className="mt-3 text-lg font-semibold text-gray-900">{event.name}</h2>
      <p className="text-sm text-gray-600">
        {new Date(event.dateTime).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
      </p>
      <p className="text-sm text-gray-600">{event.venue}</p>

      <div className="mt-4 mb-3 flex items-center justify-between">
        <span className="text-lg font-semibold text-gray-900">{formatPrice(event.ticketPrice)}</span>
        <span className="text-sm text-gray-600">
          {`${event.seatsAvailable} ${event.seatsAvailable === 1 ? 'seat' : 'seats'} left`}
        </span>
      </div>

      <button
        type="button"
        disabled={started || soldOut}
        onClick={() => onBook(event)}
        className="mt-auto w-full rounded-md bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-600"
      >
        {label}
      </button>
    </article>
  )
}