import 'i18next'
import type resources from '@/locales'

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'zh_CN'
    resources: (typeof resources)['zh_CN']
  }
}

export type i18nKeys<T> = keyof (typeof resources)['zh_CN'][T]
