import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { en } from './en';
import { uk } from './uk';
import type { Language } from '../types';

export const SUPPORTED_LANGUAGES: Language[] = ['uk', 'en'];

void i18n.use(initReactI18next).init({
  resources: { uk: { translation: uk }, en: { translation: en } },
  lng: 'uk',
  fallbackLng: 'uk',
  interpolation: { escapeValue: false }, // React сам екранує текст
  returnNull: false,
});

export function setAppLanguage(lang: Language) {
  void i18n.changeLanguage(lang);
}

export function currentLanguage(): Language {
  return i18n.language === 'en' ? 'en' : 'uk';
}

export default i18n;
