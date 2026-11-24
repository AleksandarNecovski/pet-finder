import { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import { api } from './api'

function Home() {
  const [reports, setReports] = useState([])

  useEffect(() => {
    api.getReports().then(setReports)
  }, [])

  return (
    <div style={{ padding: 24 }}>
      <h1>Шапа 🐾</h1>
      <p>Loaded {reports.length} reports from the {import.meta.env.VITE_USE_MOCK === 'true' ? 'mock' : 'real'} API.</p>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
    </Routes>
  )
}