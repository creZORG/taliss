
import 'server-only'
 
const dictionaries = {
  en: () => import('./app/locales/en.json').then((module) => module.default),
  sw: () => import('./app/locales/sw.json').then((module) => module.default),
  es: () => import('./app/locales/es.json').then((module) => module.default),
  fr: () => import('./app/locales/fr.json').then((module) => module.default),
  de: () => import('./app/locales/de.json').then((module) => module.default),
}
 
export const getDictionary = async (locale: 'en' | 'sw' | 'es' | 'fr' | 'de') => dictionaries[locale]()
