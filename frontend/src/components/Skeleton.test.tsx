import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Skeleton } from './Skeleton'

describe('Skeleton', () => {
  it('announces the loading label to screen readers', () => {
    render(<Skeleton label="Loading events…" />)
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByText('Loading events…')).toBeInTheDocument()
  })

  it('shows 3 placeholders by default', () => {
    render(<Skeleton label="Loading" />)
    expect(screen.getAllByTestId('skeleton-item')).toHaveLength(3)
  })

  it('shows the number of placeholders asked for', () => {
    render(<Skeleton label="Loading" count={6} />)
    expect(screen.getAllByTestId('skeleton-item')).toHaveLength(6)
  })

  it('supports the row variant used by lists', () => {
    render(<Skeleton label="Loading" variant="row" count={2} />)
    expect(screen.getAllByTestId('skeleton-item')).toHaveLength(2)
  })
})