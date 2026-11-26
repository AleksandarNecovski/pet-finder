import { useCallback, useState } from 'react'
import { t } from '../i18n/i18n'

export function useGeolocation() {
  const [state, setState] = useState({ position: null, loading: false, error: '' })

  // Resolves with { lat, lng }, or null if it failed
  const locate = useCallback(
    () =>
      new Promise((resolve) => {
        if (!navigator.geolocation) {
          setState((s) => ({ ...s, error: t('location.errors.unsupported') }))
          resolve(null)
          return
        }
        setState((s) => ({ ...s, loading: true, error: '' }))
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const position = { lat: pos.coords.latitude, lng: pos.coords.longitude }
            setState({ position, loading: false, error: '' })
            resolve(position)
          },
          () => {
            setState((s) => ({ ...s, loading: false, error: t('location.errors.denied') }))
            resolve(null)
          },
          { enableHighAccuracy: true, timeout: 10000 },
        )
      }),
    [],
  )

  const clearError = useCallback(() => setState((s) => ({ ...s, error: '' })), [])

  return { ...state, locate, clearError }
}