import { useEffect } from 'react'

export type ToastData = { type: 'success' | 'error'; message: string }

export function Toast({ toast, onClose }: { toast: ToastData; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000)
    return () => clearTimeout(timer)
  }, [toast, onClose])

  const color = toast.type === 'success' ? 'bg-green-700' : 'bg-red-700'

  return (
    <div
      role={toast.type === 'success' ? 'status' : 'alert'}
      className={`fixed right-4 bottom-4 left-4 z-20 rounded-md p-3 text-white shadow-lg sm:left-auto sm:max-w-sm ${color}`}
    >
      {toast.message}
    </div>
  )
}