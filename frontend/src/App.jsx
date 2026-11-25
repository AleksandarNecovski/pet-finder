import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './layout/Layout'
import Explore from './pages/Explore'
import NewReport from './pages/NewReport'
import MyReports from './pages/MyReports'

export default function App() {
  return (
    <Routes>
      {/* Pages with the sidebar / bottom menu */}
      <Route element={<Layout />}>
        <Route path="/explore" element={<Explore />} />
        <Route path="/new" element={<NewReport />} />
        <Route path="/my-reports" element={<MyReports />} />
      </Route>

      {/* Temporary: until the Landing page exists (Step 4) */}
      <Route path="/" element={<Navigate to="/explore" replace />} />
    </Routes>
  )
}