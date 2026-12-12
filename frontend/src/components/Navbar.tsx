import { useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth'

export function Navbar() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <nav className="bg-slate-900 text-white px-4 py-3 md:flex md:items-center md:justify-between">
      <div className="flex justify-between items-center">
        <Link to="/" onClick={close} className="font-bold text-lg">Event Tickets</Link>
        <button className="md:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
      </div>
      <div className={`${open ? 'flex' : 'hidden'} flex-col gap-3 mt-3 md:flex md:flex-row md:mt-0`}>
        <Link to="/" onClick={close}>Home</Link>
        {user && <Link to="/bookings" onClick={close}>My Bookings</Link>}
        {user?.role === 'ADMIN' && <Link to="/admin" onClick={close}>Admin</Link>}
        {user ? (
          <button className="text-left" onClick={() => { logout(); close() }}>Logout</button>
        ) : (
          <Link to="/login" onClick={close}>Login</Link>
        )}
      </div>
    </nav>
  )
}