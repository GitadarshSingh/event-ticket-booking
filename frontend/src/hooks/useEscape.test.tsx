import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { useEscape } from './useEscape'

function Probe({ onEscape }: { onEscape: () => void }) {
  useEscape(onEscape)
  return <p>probe</p>
}

describe('useEscape', () => {
  it('calls the handler when Escape is pressed', async () => {
    const onEscape = vi.fn()
    render(<Probe onEscape={onEscape} />)
    await userEvent.keyboard('{Escape}')
    expect(onEscape).toHaveBeenCalledTimes(1)
  })

  it('ignores other keys', async () => {
    const onEscape = vi.fn()
    render(<Probe onEscape={onEscape} />)
    await userEvent.keyboard('a')
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('stops listening after unmount', async () => {
    const onEscape = vi.fn()
    const { unmount } = render(<Probe onEscape={onEscape} />)
    unmount()
    await userEvent.keyboard('{Escape}')
    expect(onEscape).not.toHaveBeenCalled()
  })
})