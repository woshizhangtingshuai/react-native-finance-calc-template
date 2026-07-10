import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import type { Language } from './translations'

interface LanguageContextType {
  lang: Language
  toggleLanguage: () => void
  setLanguage: (l: Language) => void
}

const LanguageContext = createContext<LanguageContextType>({
  lang: 'zh',
  toggleLanguage: () => {},
  setLanguage: () => {},
})

const STORAGE_KEY = '@finance_calc_language'

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>('zh')

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved === 'en' || saved === 'zh') setLang(saved)
    })
  }, [])

  const setLanguage = useCallback((l: Language) => {
    setLang(l)
    AsyncStorage.setItem(STORAGE_KEY, l)
  }, [])

  const toggleLanguage = useCallback(() => {
    setLang((prev) => {
      const next = prev === 'zh' ? 'en' : 'zh'
      AsyncStorage.setItem(STORAGE_KEY, next)
      return next
    })
  }, [])

  return (
    <LanguageContext.Provider value={{ lang, toggleLanguage, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
