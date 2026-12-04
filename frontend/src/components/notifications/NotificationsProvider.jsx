import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../../api'
import { useAuth } from '../../auth/useAuth'
import { NotificationsContext } from './notificationsContext'

const POLL_MS = 30000 // README: the frontend checks every 30 seconds
const EMPTY = [] // one shared empty array, so memo dependencies stay stable

export default function NotificationsProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const [reloadKey, setReloadKey] = useState(0)
  // "userId" says whose notifications these are, so a previous user's list is never shown
  const [state, setState] = useState({ userId: null, items: EMPTY, error: false })

  // Asks for a fresh list (used by the poll, the tab-return refresh and the bell)
  const refresh = useCallback(() => setReloadKey((k) => k + 1), [])

  // Fetch: runs on login and every time reloadKey changes
  useEffect(() => {
    if (userId == null) return undefined
    let ignore = false
    api
      .getNotifications()
      .then((items) => {
        if (!ignore) setState({ userId, items, error: false })
      })
      .catch(() => {
        if (!ignore) {
          setState((prev) => ({
            userId,
            items: prev.userId === userId ? prev.items : EMPTY,
            error: true,
          }))
        }
      })
    return () => {
      ignore = true
    }
  }, [userId, reloadKey])

  // Polling: every 30 s while the tab is visible, plus a refresh when the user comes back
  useEffect(() => {
    if (userId == null) return undefined
    const tick = () => {
      if (!document.hidden) refresh()
    }
    const timer = setInterval(tick, POLL_MS)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [userId, refresh])

  // Updates the screen first; if the request fails, the next poll puts things right
  const markRead = useCallback(async (id) => {
    setState((prev) => ({ ...prev, items: prev.items.map((n) => (n.id === id ? { ...n, isRead: true } : n)) }))
    try {
      await api.markNotificationRead(id)
    } catch {
      // ignored on purpose
    }
  }, [])

  const markAllRead = useCallback(async () => {
    setState((prev) => ({ ...prev, items: prev.items.map((n) => ({ ...n, isRead: true })) }))
    try {
      await api.markAllNotificationsRead()
    } catch {
      // ignored on purpose
    }
  }, [])

  const current = userId != null && state.userId === userId
  const notifications = current ? state.items : EMPTY

  const value = useMemo(
    () => ({
      notifications,
      unreadCount: notifications.filter((n) => !n.isRead).length,
      loading: userId != null && !current,
      error: current && state.error,
      refresh,
      markRead,
      markAllRead,
    }),
    [notifications, userId, current, state.error, refresh, markRead, markAllRead],
  )

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}