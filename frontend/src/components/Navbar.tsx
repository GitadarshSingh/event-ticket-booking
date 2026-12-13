import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import { useAuth } from '../hooks/useAuth'

const linkClass = 'rounded px-2 py-1 hover:bg-slate-800 aria-[current=page]:bg-slate-800 aria-[current=page]:font-semibold'

export function Navbar() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <nav aria-label="Main" className="bg-slate-900 text-white px-4 py-3 md:flex md:items-center md:justify-between">
      <div className="flex justify-between items-center">
        <Link to="/" onClick={close} className="font-bold text-lg">Event Tickets</Link>
        <button
          type="button"
          className="rounded px-2 py-1 hover:bg-slate-800 md:hidden"
          aria-label="Toggle menu"
          aria-controls="nav-menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          Menu
        </button>
      </div>
      <div id="nav-menu" className={`${open ? 'flex' : 'hidden'} flex-col gap-2 mt-3 md:flex md:flex-row md:items-center md:mt-0`}>
        <NavLink to="/" end onClick={close} className={linkClass}>Home</NavLink>
        {user && <NavLink to="/bookings" onClick={close} className={linkClass}>My Bookings</NavLink>}
        {user?.role === 'ADMIN' && <NavLink to="/admin" onClick={close} className={linkClass}>Admin</NavLink>}
        {user ? (
          <button type="button" className={`${linkClass} text-left`} onClick={() => { logout(); close() }}>Logout</button>
        ) : (
          <NavLink to="/login" onClick={close} className={linkClass}>Login</NavLink>
        )}
      </div>
    </nav>
  )
}
