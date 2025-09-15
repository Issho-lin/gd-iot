import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'setting'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'setting',
  })
}
export const _columns = [
  {
    key: 'roleCode',
    title: t('$编码$'),
    ellipsis: true,
  },
  {
    key: 'roleName',
    title: t('$角色名称$'),
    ellipsis: true,
  },
  {
    key: 'remarks',
    title: t('$备注$'),
    ellipsis: true,
  },
  {
    key: 'createTime',
    title: t('$创建时间$'),
    ellipsis: true,
  },
  {
    key: 'creatorName',
    title: t('$创建人$'),
    ellipsis: true,
  },
]
