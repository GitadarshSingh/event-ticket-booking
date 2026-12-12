import { BrowserRouter, Route, Routes } from 'react-router'
import { AdminRoute } from './components/AdminRoute'
import { Navbar } from './components/Navbar'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthProvider'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { MyBookings } from './pages/MyBookings'
import { Placeholder } from './pages/Placeholder'
import { Register } from './pages/Register'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Home />} />
            <Route path="/bookings" element={<MyBookings />} />
          </Route>
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<Placeholder title="Admin" />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}