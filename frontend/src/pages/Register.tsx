import { Link, useNavigate } from 'react-router'
import { api } from '../api/client'
import { AuthForm, type Field } from '../components/AuthForm'
import { useAuth } from '../hooks/useAuth'

const fields: Field[] = [
  { name: 'name', label: 'Name', type: 'text', validate: (v) => (v.trim() ? '' : 'Enter your name') },
  { name: 'email', label: 'Email', type: 'email', validate: (v) => (/^\S+@\S+\.\S+$/.test(v) ? '' : 'Enter a valid email') },
  { name: 'password', label: 'Password', type: 'password', validate: (v) => (v.length >= 8 ? '' : 'Password must be at least 8 characters') },
]

export function Register() {
  const { login } = useAuth()
  const navigate = useNavigate()

  return (
    <AuthForm
      title="Create your account"
      submitLabel="Create account"
      fields={fields}
      onSubmit={async (v) => {
        await api('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name: v.name, email: v.email, password: v.password }),
        })
        // register token nahi deta, isliye turant login
        await login(v.email, v.password)
        navigate('/dashboard')
      }}
      footer={<>Already registered? <Link to="/login" className="text-indigo-600 underline">Log in</Link></>}
    />
  )
}