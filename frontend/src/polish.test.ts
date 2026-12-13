import { describe, expect, it } from 'vitest'
import html from '../index.html?raw'

describe('UX polish basics', () => {
  it('has a proper page title', () => {
    expect(html).toContain('<title>Event Tickets</title>')
  })

  it('has a page description for search engines', () => {
    expect(html).toContain('name="description"')
  })
})
