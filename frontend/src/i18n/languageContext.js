import { createContext, useContext } from 'react'
import { getLanguage, raw, t } from './i18n'

export const LanguageContext = createContext({ lang: getLanguage(), setLang: () => {}, t, raw })

// const { t, raw, lang, setLang } = useT()
export const useT = () => useContext(LanguageContext)
