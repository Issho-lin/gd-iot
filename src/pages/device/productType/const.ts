/*
 * @Author: linqibin
 * @Date: 2023-05-10 16:54:59
 * @LastEditors: liuyue
 * @LastEditTime: 2023-12-06 16:46:11
 * @Description:
 *
 * Copyright (c) 2023 by 智慧空间研究院/金地空间科技, All Rights Reserved.
 */

import dayjs from 'dayjs'
import i18n from 'i18next'
import type { i18nKeys } from '@/locales/i18next'
type i18nKey = i18nKeys<'device'>
const t = (key: i18nKey) => {
  return i18n.t(key, {
    ns: 'device',
  })
}
export const _columns = [
  {
    key: 'productTypeName',
    title: t('$产品分类$'),
    ellipsis: true,
  },
  {
    key: 'productNum',
    title: t('$产品数量$'),
    ellipsis: true,
  },
  {
    key: 'productTypeCode',
    title: t('$编码$'),
    ellipsis: true,
  },
  {
    key: 'updateTime',
    title: t('$创建时间$'),
    ellipsis: true,
    render: (time: string) => (time ? dayjs(time).format('YYYY-MM-DD HH:mm:ss') : '--'),
  },
]
