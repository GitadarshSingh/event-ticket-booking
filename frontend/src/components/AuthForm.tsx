import { useState, type FormEvent, type ReactNode } from 'react'

export type Field = {
  name: string
  label: string
  type: 'text' | 'email' | 'password'
  validate: (value: string) => string // '' matlab sab theek
}

type Props = {
  title: string
  submitLabel: string
  fields: Field[]
  onSubmit: (values: Record<string, string>) => Promise<void>
  footer: ReactNode
}

export function AuthForm({ title, submitLabel, fields, onSubmit, footer }: Props) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.name, ''])),
  )
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setServerError('')

    const found = Object.fromEntries(fields.map((f) => [f.name, f.validate(values[f.name])]))
    setErrors(found)
    if (Object.values(found).some(Boolean)) return

    setLoading(true)
    try {
      await onSubmit(values)
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="mx-auto w-full max-w-sm px-4 py-10">
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">{title}</h1>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {serverError && (
          <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
            {serverError}
          </p>
        )}

        {fields.map((f) => (
          <div key={f.name}>
            <label htmlFor={f.name} className="mb-1 block text-sm font-medium text-gray-700">
              {f.label}
            </label>
            <input
              id={f.name}
              type={f.type}
              value={values[f.name]}
              onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}
              aria-invalid={Boolean(errors[f.name])}
              aria-describedby={errors[f.name] ? `${f.name}-error` : undefined}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-base focus:border-indigo-600 focus:outline-2 focus:outline-indigo-600 aria-invalid:border-red-500"
            />
            {errors[f.name] && (
              <p id={`${f.name}-error`} className="mt-1 text-sm text-red-600">
                {errors[f.name]}
              </p>
            )}
          </div>
        ))}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-indigo-600 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading ? 'Please wait\u2026' : submitLabel}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-gray-600">{footer}</p>
    </main>
  )
}