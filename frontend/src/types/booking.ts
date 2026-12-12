import type { EventItem } from './event'

export type Booking = {
  id: string
  tickets: number
  totalPrice: number
  status: 'CONFIRMED' | 'CANCELLED'
  bookedAt: string
  event: EventItem
}