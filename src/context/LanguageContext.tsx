import React, { createContext, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS, type LanguageCode, type TranslationDict } from '../i18n/translations';

interface LanguageContextValue {
  lang: LanguageCode;
  setLang: (code: LanguageCode) => void;
  t: TranslationDict;
}

const LANG_KEY = 'sunseat_lang_v1';

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  t: TRANSLATIONS.en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<LanguageCode>(() => {
    try {
      const stored = localStorage.getItem(LANG_KEY) as LanguageCode | null;
      if (stored && stored in TRANSLATIONS) return stored;
    } catch {
      // Ignore
    }
    return 'en';
  });

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
      document.documentElement.lang = lang;
    } catch {
      // Ignore
    }
  }, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: TRANSLATIONS[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
