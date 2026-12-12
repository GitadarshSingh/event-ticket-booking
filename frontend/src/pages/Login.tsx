import { Link, useNavigate } from 'react-router'
import { AuthForm, type Field } from '../components/AuthForm'
import { useAuth } from '../hooks/useAuth'

const fields: Field[] = [
  { name: 'email', label: 'Email', type: 'email', validate: (v) => (/^\S+@\S+\.\S+$/.test(v) ? '' : 'Enter a valid email') },
  { name: 'password', label: 'Password', type: 'password', validate: (v) => (v ? '' : 'Enter your password') },
]

export function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()

  return (
    <AuthForm
      title="Log in"
      submitLabel="Log in"
      fields={fields}
      onSubmit={async (v) => {
        await login(v.email, v.password)
        navigate('/dashboard')
      }}
      footer={<>New here? <Link to="/register" className="text-indigo-600 underline">Create an account</Link></>}
    />
  )
}