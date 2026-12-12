import { describe, expect, it } from 'vitest'
import { validateEvent, validateSeats } from './validateEvent'

const valid = {
  eventCode: 'EVT001',
  name: 'Rock Night',
  venue: 'City Stadium',
  category: 'concert',
  dateTime: '2030-01-01T18:00',
  ticketPrice: '500',
  seatsAvailable: '100',
}

describe('validateEvent', () => {
  it('returns no errors for valid values', () => {
    expect(validateEvent(valid)).toEqual({})
  })

  it.each(['eventCode', 'name', 'venue', 'dateTime', 'ticketPrice', 'seatsAvailable'])(
    'requires %s',
    (field) => {
      const errors = validateEvent({ ...valid, [field]: '   ' })
      expect(errors[field]).toBeTruthy()
    },
  )

  it('rejects an unknown category', () => {
    expect(validateEvent({ ...valid, category: 'party' }).category).toBeTruthy()
  })

  it('rejects an invalid date', () => {
    expect(validateEvent({ ...valid, dateTime: 'not-a-date' }).dateTime).toBeTruthy()
  })

  it('rejects a negative or non-numeric price', () => {
    expect(validateEvent({ ...valid, ticketPrice: '-5' }).ticketPrice).toBeTruthy()
    expect(validateEvent({ ...valid, ticketPrice: 'abc' }).ticketPrice).toBeTruthy()
  })

  it('rejects seats that are negative or not a whole number', () => {
    expect(validateEvent({ ...valid, seatsAvailable: '-1' }).seatsAvailable).toBeTruthy()
    expect(validateEvent({ ...valid, seatsAvailable: '2.5' }).seatsAvailable).toBeTruthy()
  })
})

describe('validateSeats', () => {
  it('accepts a whole number of 1 or more', () => {
    expect(validateSeats('5')).toBeNull()
  })

  it.each(['0', '-3', '1.5', 'abc', ''])('rejects "%s"', (value) => {
    expect(validateSeats(value)).toBeTruthy()
  })
})