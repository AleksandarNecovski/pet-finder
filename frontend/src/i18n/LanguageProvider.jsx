import { useCallback, useEffect, useMemo, useState } from 'react'
import { getLanguage, raw, setLanguage, t } from './i18n'
import { LanguageContext } from './languageContext'

export default function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(getLanguage)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLang = useCallback((next) => {
    setLanguage(next) // helpers outside React read the new language from here
    setLangState(next)
  }, [])

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t: (key, params) => t(key, params, lang),
      raw: (key) => raw(key, lang),
    }),
    [lang, setLang],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
