import { Routes, Route } from 'react-router-dom'
import Layout from './layout/Layout'
import ProtectedRoute from './auth/ProtectedRoute'
import Explore from './pages/Explore'
import NewReport from './pages/NewReport'
import MyReports from './pages/MyReports'
import Login from './pages/Login'
import Register from './pages/Register'
import Landing from './pages/Landing'
import ReportDetails from './pages/ReportDetails'

export default function App() {
  return (
    <Routes>
      {/* Without sidebar */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* With sidebar / bottom menu */}
      <Route element={<Layout />}>
        <Route path="/explore" element={<Explore />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/reports/:id" element={<ReportDetails />} />

        {/* Logged-in users only */}
        <Route element={<ProtectedRoute />}>
          <Route path="/new" element={<NewReport />} />
          <Route path="/my-reports" element={<MyReports />} />
        </Route>
      </Route>

      <Route path="/" element={<Landing />} />
    </Routes>
  )
}