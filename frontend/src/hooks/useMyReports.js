import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'

export function useMyReports() {
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState({ key: null, data: [], error: null })

  useEffect(() => {
    let ignore = false
    api
      .getMyReports()
      .then((data) => {
        if (!ignore) setResult({ key: reloadKey, data, error: null })
      })
      .catch((error) => {
        if (!ignore) setResult((prev) => ({ key: reloadKey, data: prev.data, error }))
      })
    return () => {
      ignore = true
    }
  }, [reloadKey])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])

  // After editing or resolving, update one report in the list without asking the server again
  const patch = useCallback(
    (id, changes) =>
      setResult((prev) => ({
        ...prev,
        data: prev.data.map((r) => (r.id === id ? { ...r, ...changes } : r)),
      })),
    [],
  )

  const current = result.key === reloadKey
  return { reports: result.data, loading: !current, error: current ? result.error : null, reload, patch }
}