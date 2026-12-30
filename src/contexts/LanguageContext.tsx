import React, { createContext, useContext, useEffect, useState } from 'react';

export type AppLanguage = 'en' | 'ur' | 'ar';

export interface LanguageStrings {
  label: string;
  nativeLabel: string;
  dir: 'ltr' | 'rtl';
  requestQuote: string;
  products: string;
  services: string;
  tools: string;
  contact: string;
  bannerTitle: string;
  bannerBody: string;
  switchToEnglish: string;
}

export const LANGUAGE_COPY: Record<AppLanguage, LanguageStrings> = {
  en: {
    label: 'EN',
    nativeLabel: 'English',
    dir: 'ltr',
    requestQuote: 'Request Quote',
    products: 'Products',
    services: 'Services',
    tools: 'Business Tools',
    contact: 'Contact',
    bannerTitle: 'Evonix Technologies — Sialkot, Pakistan',
    bannerBody: 'Custom software, offline-first ERP & POS systems, web platforms, and free seller calculators.',
    switchToEnglish: 'English',
  },
  ur: {
    label: 'اردو',
    nativeLabel: 'اردو',
    dir: 'rtl',
    requestQuote: 'کوٹ لیں',
    products: 'پروڈکٹس',
    services: 'سروسز',
    tools: 'فری ٹولز',
    contact: 'رابطہ',
    bannerTitle: 'ایونیکس ٹیکنالوجیز — سیالکوٹ، پاکستان',
    bannerBody:
      'کسٹم سافٹ ویئر، آف لائن ERP اور POS سسٹمز، تیز رفتار ویب سائٹس اور ای کامرس سیلر کیلکولیٹرز۔ سیالکوٹ چیمبر آف کامرس سے رجسٹرڈ۔',
    switchToEnglish: 'English',
  },
  ar: {
    label: 'العربية',
    nativeLabel: 'العربية',
    dir: 'rtl',
    requestQuote: 'اطلب عرض سعر',
    products: 'المنتجات',
    services: 'الخدمات',
    tools: 'أدوات الأعمال',
    contact: 'تواصل معنا',
    bannerTitle: 'إيفونيكس تكنولوجيز — أنظمة ERP ونقاط البيع وتطوير المواقع',
    bannerBody:
      'حلول برمجية مخصصة وأنظمة محاسبة ونقاط بيع متوافقة مع ضريبة القيمة المضافة في الإمارات ومتاجر إلكترونية سريعة وحاسبات مجانية للبائعين.',
    switchToEnglish: 'English',
  },
};

interface LanguageContextValue {
  lang: AppLanguage;
  dir: 'ltr' | 'rtl';
  copy: LanguageStrings;
  setLang: (next: AppLanguage) => void;
}

const STORAGE_KEY = 'evonix_ui_lang';

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  dir: 'ltr',
  copy: LANGUAGE_COPY.en,
  setLang: () => {},
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    if (typeof window === 'undefined') return 'en';
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === 'en' || stored === 'ur' || stored === 'ar') return stored;
    } catch {
      // Ignore storage access errors
    }
    return 'en';
  });

  useEffect(() => {
    const dir = LANGUAGE_COPY[lang].dir;
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  const setLang = (next: AppLanguage) => {
    setLangState(next);
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        dir: LANGUAGE_COPY[lang].dir,
        copy: LANGUAGE_COPY[lang],
        setLang,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
