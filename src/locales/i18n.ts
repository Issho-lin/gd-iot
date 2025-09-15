import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import resources from '@/locales'
import Cache from '@/utils/cache'

console.log(resources)

const lng = Cache.get('language')

i18n
  .use(initReactI18next)
  .init({ resources, lng: lng ?? 'zh_CN', interpolation: { escapeValue: false } })

export default i18n
