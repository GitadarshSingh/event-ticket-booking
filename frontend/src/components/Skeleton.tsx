type Props = {
  label: string
  count?: number
  variant?: 'card' | 'row'
}

export function Skeleton({ label, count = 3, variant = 'card' }: Props) {
  const items = Array.from({ length: count }, (_, i) => i)

  return (
    <div role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">{label}</span>
      <div
        aria-hidden="true"
        className={variant === 'card' ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3' : 'space-y-3'}
      >
        {items.map((i) =>
          variant === 'card' ? (
            <div
              key={i}
              data-testid="skeleton-item"
              className="animate-pulse rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
            >
              <div className="h-5 w-20 rounded-full bg-gray-200" />
              <div className="mt-4 h-5 w-3/4 rounded bg-gray-200" />
              <div className="mt-3 h-4 w-1/2 rounded bg-gray-200" />
              <div className="mt-2 h-4 w-2/3 rounded bg-gray-200" />
              <div className="mt-6 h-9 w-full rounded-md bg-gray-200" />
            </div>
          ) : (
            <div
              key={i}
              data-testid="skeleton-item"
              className="animate-pulse rounded-xl border border-gray-200 bg-white p-4"
            >
              <div className="h-5 w-1/2 rounded bg-gray-200" />
              <div className="mt-3 h-4 w-1/3 rounded bg-gray-200" />
            </div>
          ),
        )}
      </div>
    </div>
  )
}