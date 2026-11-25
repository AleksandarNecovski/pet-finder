import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'

export function useReports({ lat, lng, radiusKm, type, species }) {
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState({ key: null, data: [], error: null })

  // Identifies the request the current result belongs to
  const key = `${lat}|${lng}|${radiusKm}|${type}|${species}|${reloadKey}`

  useEffect(() => {
    let ignore = false // ignore answers of outdated requests
    api
      .getReports({ lat, lng, radiusKm, type: type || undefined, species: species || undefined })
      .then((data) => {
        if (!ignore) setResult({ key, data, error: null })
      })
      .catch((error) => {
        if (!ignore) setResult((prev) => ({ key, data: prev.data, error }))
      })
    return () => {
      ignore = true
    }
  }, [key, lat, lng, radiusKm, type, species])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])

  return {
    reports: result.data, // previous data stays visible while a new request loads
    loading: result.key !== key,
    error: result.key === key ? result.error : null,
    reload,
  }
}