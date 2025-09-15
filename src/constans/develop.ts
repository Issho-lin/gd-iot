import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'constans'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'constans',
  })
}
/**
 * 适配器状态
 */
export enum AdapterStatus {
  STOP = 'STOP',
  RETRYING = 'RETRYING',
  RUNNING = 'RUNNING',
}
/**
 * 适配器状态表
 */
export const AdapterStatusMap = new Map([
  [AdapterStatus.STOP, t('$停止$')],
  [AdapterStatus.RETRYING, t('$重试中$')],
  [AdapterStatus.RUNNING, t('$运行中$')],
])
