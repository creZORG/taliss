import 'server-only'
 
const dictionaries = {
  en: () => import('./locales/en.json').then((module) => module.default),
  sw: () => import('./locales/sw.json').then((module) => module.default),
}
 
export const getDictionary = async (locale: 'en' | 'sw') => dictionaries[locale]()
