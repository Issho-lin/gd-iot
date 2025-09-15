import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'setting'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'setting',
  })
}
/*
 * @Author: linqibin
 * @Date: 2023-05-10 16:54:59
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-11 08:48:40
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
export const _columns = [
  {
    key: 'orgName',
    title: t('$机构名称$'),
    ellipsis: true,
  },
  {
    key: 'parentName',
    title: t('$上级机构$'),
    ellipsis: true,
  },
]
export const reconcileParentNode = (tree: any, id: number) => {
  let parentNode = null
  function loop(_tree: any) {
    for (const item of _tree) {
      if (item.orgId === id) {
        break
      }
      if (Array.isArray(item.children) && item.children.length > 0) {
        parentNode = item
        loop(item.children)
      }
    }
  }
  loop(tree)
  return parentNode
}
