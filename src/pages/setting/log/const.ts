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
 * @Date: 2023-05-08 14:53:12
 * @LastEditors: linqibin
 * @LastEditTime: 2023-05-08 14:53:39
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */
export const _columns = [
  {
    key: 'createTime',
    title: t('$记录时间$'),
  },
  {
    key: 'ip',
    title: t('$访问IP$'),
  },
  {
    key: 'module',
    title: t('$模块$'),
  },
  {
    key: 'remarks',
    title: t('$操作事项$'),
  },
  {
    key: 'creatorName',
    title: t('$操作人$'),
  },
]
