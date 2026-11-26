import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'

export function useReport(id) {
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState({ key: null, data: null, error: null })
  const key = `${id}|${reloadKey}`

  useEffect(() => {
    let ignore = false
    api
      .getReport(id)
      .then((data) => {
        if (!ignore) setResult({ key, data, error: null })
      })
      .catch((error) => {
        if (!ignore) setResult({ key, data: null, error })
      })
    return () => {
      ignore = true
    }
  }, [key, id])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])
  const current = result.key === key

  return {
    report: current ? result.data : null,
    loading: !current,
    error: current ? result.error : null,
    reload,
  }
}