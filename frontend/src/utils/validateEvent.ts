export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const

export type EventFormValues = {
  eventCode: string
  name: string
  venue: string
  category: string
  dateTime: string
  ticketPrice: string
  seatsAvailable: string
}

export type EventFormErrors = Record<string, string>

export function validateEvent(values: EventFormValues): EventFormErrors {
  const errors: EventFormErrors = {}

  if (!values.eventCode.trim()) errors.eventCode = 'Event code is required'
  if (!values.name.trim()) errors.name = 'Name is required'
  if (!values.venue.trim()) errors.venue = 'Venue is required'

  if (!(CATEGORIES as readonly string[]).includes(values.category)) {
    errors.category = 'Choose a valid category'
  }

  if (!values.dateTime.trim()) {
    errors.dateTime = 'Date and time is required'
  } else if (Number.isNaN(new Date(values.dateTime).getTime())) {
    errors.dateTime = 'Enter a valid date and time'
  }

  const price = values.ticketPrice.trim()
  if (!price) {
    errors.ticketPrice = 'Ticket price is required'
  } else if (Number.isNaN(Number(price)) || Number(price) < 0) {
    errors.ticketPrice = 'Price must be a number, 0 or more'
  }

  const seats = values.seatsAvailable.trim()
  if (!seats) {
    errors.seatsAvailable = 'Seats are required'
  } else if (!Number.isInteger(Number(seats)) || Number(seats) < 0) {
    errors.seatsAvailable = 'Seats must be a whole number, 0 or more'
  }

  return errors
}

export function validateSeats(value: string): string | null {
  const v = value.trim()
  if (!v) return 'Seats are required'
  if (!Number.isInteger(Number(v)) || Number(v) < 1) {
    return 'Seats must be a whole number, 1 or more'
  }
  return null
}