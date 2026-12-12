import { createContext } from 'react'

export type User = { id: string; name: string; email: string; role: 'USER' | 'ADMIN' }

export type AuthValue = {
  user: User | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthValue | null>(null)