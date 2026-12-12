import { BrowserRouter, Route, Routes } from 'react-router'
import { AdminRoute } from './components/AdminRoute'
import { Navbar } from './components/Navbar'
import { AuthProvider } from './context/AuthProvider'
import { Placeholder } from './pages/Placeholder'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Placeholder title="Home" />} />
          <Route path="/login" element={<Placeholder title="Login" />} />
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<Placeholder title="Admin" />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}