import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = resolve(__dirname, '..')
const html = readFileSync(resolve(root, 'index.html'), 'utf8')
const css = readFileSync(resolve(root, 'src/index.css'), 'utf8')

describe('UX polish basics', () => {
  it('has a proper page title', () => {
    expect(html).toContain('<title>Event Tickets</title>')
  })

  it('has a visible keyboard focus style for every control', () => {
    expect(css).toContain(':focus-visible')
    expect(css).toContain('outline')
  })

  it('gives the page a soft background colour', () => {
    expect(css).toMatch(/body\s*\{[^}]*background/)
  })

  it('respects reduced-motion preferences', () => {
    expect(css).toContain('prefers-reduced-motion')
  })
})