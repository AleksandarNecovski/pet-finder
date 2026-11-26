import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'

export function useMatches(reportId, enabled) {
  const [result, setResult] = useState({ id: null, data: [], error: false })

  useEffect(() => {
    if (!enabled) return undefined
    let ignore = false
    api
      .getMatches(reportId)
      .then((data) => {
        if (!ignore) setResult({ id: reportId, data, error: false })
      })
      .catch(() => {
        if (!ignore) setResult({ id: reportId, data: [], error: true })
      })
    return () => {
      ignore = true
    }
  }, [enabled, reportId])

  // After confirm / reject, update the list without asking the server again
  const setStatus = useCallback(
    (matchId, status) =>
      setResult((prev) => ({
        ...prev,
        data: prev.data.map((m) => (m.id === matchId ? { ...m, status } : m)),
      })),
    [],
  )

  const current = enabled && result.id === reportId
  return {
    matches: current ? result.data : [],
    loading: enabled && !current,
    error: current && result.error,
    setStatus,
  }
}