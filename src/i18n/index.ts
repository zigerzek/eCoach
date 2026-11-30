import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { applyCalendarLocale } from './calendarLocale';
import { en } from './en';
import { uk } from './uk';
import type { Language } from '../types';

export const SUPPORTED_LANGUAGES: Language[] = ['uk', 'en'];

// Методи викликаються саме на екземплярі i18n (іменований `use` конфліктує з правилом React-хуків)
// eslint-disable-next-line import/no-named-as-default-member
void i18n.use(initReactI18next).init({
  resources: { uk: { translation: uk }, en: { translation: en } },
  lng: 'uk',
  fallbackLng: 'uk',
  interpolation: { escapeValue: false }, // React сам екранує текст
  returnNull: false,
});

export function setAppLanguage(lang: Language) {
  applyCalendarLocale(lang);
  // eslint-disable-next-line import/no-named-as-default-member
  void i18n.changeLanguage(lang);
}

export function currentLanguage(): Language {
  return i18n.language === 'en' ? 'en' : 'uk';
}

export default i18n;
